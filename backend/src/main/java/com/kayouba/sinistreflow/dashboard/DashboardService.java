package com.kayouba.sinistreflow.dashboard;

import com.kayouba.sinistreflow.sinistre.HistoriqueStatut;
import com.kayouba.sinistreflow.sinistre.HistoriqueStatutRepository;
import com.kayouba.sinistreflow.sinistre.SinistreRepository;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Calcule les indicateurs à partir de requêtes agrégées (count, group by) :
 * on ne charge pas tous les dossiers en mémoire pour les compter.
 */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    /** Dossiers sur lesquels une décision ou un paiement est encore attendu. */
    static final Set<StatutSinistre> STATUTS_EN_COURS = EnumSet.of(
            StatutSinistre.DECLARE, StatutSinistre.EN_INSTRUCTION, StatutSinistre.EXPERTISE, StatutSinistre.ACCEPTE);

    /** Les deux décisions possibles sur un dossier. Le workflow garantit qu'un dossier n'en reçoit qu'une. */
    static final Set<StatutSinistre> STATUTS_DECISION = EnumSet.of(StatutSinistre.ACCEPTE, StatutSinistre.REFUSE);

    private final SinistreRepository sinistreRepository;
    private final HistoriqueStatutRepository historiqueRepository;

    public DashboardService(SinistreRepository sinistreRepository, HistoriqueStatutRepository historiqueRepository) {
        this.sinistreRepository = sinistreRepository;
        this.historiqueRepository = historiqueRepository;
    }

    public DashboardDto calculer() {
        List<HistoriqueStatut> decisions = historiqueRepository.findAvecSinistreParNouveauStatut(STATUTS_DECISION);
        long acceptations = compterAcceptations(decisions);

        return new DashboardDto(
                sinistreRepository.count(),
                sinistreRepository.countByStatutIn(STATUTS_EN_COURS),
                sinistreRepository.countByDeclarationTardiveTrueAndStatutIn(STATUTS_EN_COURS),
                delaiMoyenTraitementJours(decisions),
                tauxAcceptation(decisions.size(), acceptations),
                decisions.size(),
                acceptations,
                repartitionParType());
    }

    /** Délai moyen, en jours, entre la déclaration et la décision (acceptation ou refus), arrondi à 0,1. */
    private Double delaiMoyenTraitementJours(List<HistoriqueStatut> decisions) {
        if (decisions.isEmpty()) {
            return null;
        }
        double moyenne = decisions.stream()
                .mapToLong(decision -> ChronoUnit.DAYS.between(
                        decision.getSinistre().getDateDeclaration(), decision.getDate().toLocalDate()))
                .average()
                .orElseThrow();
        return arrondiAuDixieme(moyenne);
    }

    private long compterAcceptations(List<HistoriqueStatut> decisions) {
        return decisions.stream()
                .filter(decision -> decision.getNouveauStatut() == StatutSinistre.ACCEPTE)
                .count();
    }

    /** Part des décisions qui sont des acceptations, en pourcentage arrondi à 0,1. */
    private Double tauxAcceptation(long nombreDecisions, long acceptations) {
        if (nombreDecisions == 0) {
            return null;
        }
        return arrondiAuDixieme(100.0 * acceptations / nombreDecisions);
    }

    /** Tous les types, dans l'ordre de l'enum, y compris ceux à 0 : le graphique garde toujours la même forme. */
    private List<DashboardDto.RepartitionType> repartitionParType() {
        Map<TypeSinistre, Long> nombres = sinistreRepository.compterParType().stream()
                .collect(Collectors.toMap(SinistreRepository.NombreParType::getType, SinistreRepository.NombreParType::getNombre));
        return Arrays.stream(TypeSinistre.values())
                .map(type -> new DashboardDto.RepartitionType(type, nombres.getOrDefault(type, 0L)))
                .toList();
    }

    /**
     * Arrondi d'affichage d'un indicateur statistique (pas un montant : un double convient ici).
     * Math.round arrondit la moitié vers le haut : 7,75 donne 7,8.
     */
    private static double arrondiAuDixieme(double valeur) {
        return Math.round(valeur * 10) / 10.0;
    }
}

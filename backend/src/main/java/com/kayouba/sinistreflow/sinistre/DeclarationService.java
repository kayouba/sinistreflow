package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.RegleMetierException;
import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.ContratService;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.sinistre.dto.DeclarationRequest;
import com.kayouba.sinistreflow.sinistre.dto.SinistreDetailDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Déclaration d'un sinistre par un sociétaire. Applique les règles (simplifiées) :
 * 1. le contrat doit être actif ;
 * 2. la date de survenance doit être dans la période du contrat et pas dans le futur ;
 * 3. le type de sinistre doit faire partie des garanties du contrat ;
 * 4. une déclaration hors délai est acceptée mais marquée tardive.
 */
@Service
public class DeclarationService {

    private static final DateTimeFormatter FORMAT_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ContratService contratService;
    private final SinistreRepository sinistreRepository;
    private final RegleDeclarationTardive regleDeclarationTardive;
    private final Clock clock;

    public DeclarationService(ContratService contratService, SinistreRepository sinistreRepository,
                              RegleDeclarationTardive regleDeclarationTardive, Clock clock) {
        this.contratService = contratService;
        this.sinistreRepository = sinistreRepository;
        this.regleDeclarationTardive = regleDeclarationTardive;
        this.clock = clock;
    }

    @Transactional
    public SinistreDetailDto declarer(DeclarationRequest demande) {
        Contrat contrat = contratService.trouver(demande.contratId());
        LocalDateTime maintenant = LocalDateTime.now(clock);
        LocalDate aujourdHui = maintenant.toLocalDate();

        verifierContratActif(contrat);
        verifierDateSurvenance(contrat, demande.dateSurvenance(), aujourdHui);
        verifierGarantie(contrat, demande.type());
        boolean tardive = regleDeclarationTardive.estTardive(demande.type(), demande.dateSurvenance(), aujourdHui);

        // Montant ramené à 2 décimales (2500 devient 2500.00), comme en base. @Digits garantit qu'il n'y a pas d'arrondi.
        BigDecimal montantEstime = demande.montantEstime().setScale(2);

        Sinistre sinistre = new Sinistre(contrat, demande.type(), demande.dateSurvenance(),
                demande.lieu().strip(), demande.description().strip(), montantEstime, tardive, maintenant);
        sinistreRepository.save(sinistre);
        sinistre.attribuerReference();
        return SinistreDetailDto.depuis(sinistre);
    }

    private void verifierContratActif(Contrat contrat) {
        if (contrat.getStatut() != StatutContrat.ACTIF) {
            throw new RegleMetierException("CONTRAT_INACTIF",
                    "Le contrat " + contrat.getNumero() + " n'est pas actif : aucun sinistre ne peut y être déclaré.");
        }
    }

    private void verifierDateSurvenance(Contrat contrat, LocalDate dateSurvenance, LocalDate aujourdHui) {
        if (dateSurvenance.isAfter(aujourdHui)) {
            throw new RegleMetierException("HORS_PERIODE",
                    "La date de survenance ne peut pas être dans le futur.");
        }
        if (dateSurvenance.isBefore(contrat.getDateDebut()) || dateSurvenance.isAfter(contrat.getDateFin())) {
            throw new RegleMetierException("HORS_PERIODE",
                    "La date de survenance (" + dateSurvenance.format(FORMAT_DATE)
                            + ") est en dehors de la période de validité du contrat, du "
                            + contrat.getDateDebut().format(FORMAT_DATE) + " au "
                            + contrat.getDateFin().format(FORMAT_DATE) + ".");
        }
    }

    private void verifierGarantie(Contrat contrat, TypeSinistre type) {
        if (!contrat.getGaranties().contains(type)) {
            throw new RegleMetierException("GARANTIE_NON_COUVERTE",
                    "La garantie « " + type.getLibelle() + " » n'est pas couverte par le contrat "
                            + contrat.getNumero() + ".");
        }
    }
}

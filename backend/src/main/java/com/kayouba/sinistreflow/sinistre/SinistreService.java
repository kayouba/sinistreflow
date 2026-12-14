package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.PageResponse;
import com.kayouba.sinistreflow.common.ParametreInvalideException;
import com.kayouba.sinistreflow.common.RegleMetierException;
import com.kayouba.sinistreflow.common.RessourceIntrouvableException;
import com.kayouba.sinistreflow.sinistre.dto.CriteresRecherche;
import com.kayouba.sinistreflow.sinistre.dto.SinistreDetailDto;
import com.kayouba.sinistreflow.sinistre.dto.SinistreResumeDto;
import com.kayouba.sinistreflow.sinistre.dto.TransitionRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Set;

/**
 * Consultation des dossiers et instruction par le gestionnaire (changements de statut).
 */
@Service
@Transactional(readOnly = true)
public class SinistreService {

    /**
     * Sans authentification, toutes les transitions sont attribuées au même gestionnaire.
     * Avec Spring Security, l'auteur viendrait de l'utilisateur connecté.
     */
    public static final String AUTEUR_GESTIONNAIRE = "Claire Moreau (gestionnaire)";

    /**
     * Champs sur lesquels la liste peut être triée (?sort=champ,asc|desc).
     * Liste blanche : la requête étant écrite à la main, Spring Data ajouterait n'importe quel champ
     * au ORDER BY sans le vérifier, et un champ inconnu provoquerait une erreur 500.
     */
    private static final Set<String> CHAMPS_TRIABLES =
            Set.of("reference", "type", "statut", "dateSurvenance", "dateDeclaration", "montantEstime");

    private final SinistreRepository sinistreRepository;
    private final SinistreWorkflow workflow;
    private final IndemnisationService indemnisationService;
    private final Clock clock;

    public SinistreService(SinistreRepository sinistreRepository, SinistreWorkflow workflow,
                           IndemnisationService indemnisationService, Clock clock) {
        this.sinistreRepository = sinistreRepository;
        this.workflow = workflow;
        this.indemnisationService = indemnisationService;
        this.clock = clock;
    }

    public PageResponse<SinistreResumeDto> rechercher(CriteresRecherche criteres, Pageable pageable) {
        for (Sort.Order ordre : pageable.getSort()) {
            if (!CHAMPS_TRIABLES.contains(ordre.getProperty())) {
                throw new ParametreInvalideException("Tri impossible sur le champ « " + ordre.getProperty()
                        + " ». Champs autorisés : " + String.join(", ", CHAMPS_TRIABLES.stream().sorted().toList()) + ".");
            }
        }
        return PageResponse.depuis(
                sinistreRepository.rechercher(criteres.statut(), criteres.type(), criteres.tardive(),
                        criteres.titulaire(), criteres.recherche(), pageable),
                SinistreResumeDto::depuis);
    }

    public SinistreDetailDto detail(Long id) {
        return SinistreDetailDto.depuis(trouver(id));
    }

    public Set<StatutSinistre> transitionsPossibles(Long id) {
        return workflow.transitionsPossibles(trouver(id).getStatut());
    }

    /**
     * Fait avancer le dossier. Ordre des contrôles : la transition doit exister (409),
     * puis les règles propres au statut visé (422). Le passage à INDEMNISE calcule le montant.
     * Pas d'appel à save() : l'entité est suivie par JPA, ses modifications sont écrites à la fin de la transaction.
     */
    @Transactional
    public SinistreDetailDto changerStatut(Long id, TransitionRequest demande) {
        Sinistre sinistre = trouver(id);
        StatutSinistre nouveauStatut = demande.statut();
        String commentaire = (demande.commentaire() == null || demande.commentaire().isBlank())
                ? null
                : demande.commentaire().strip();

        workflow.verifierTransition(sinistre.getStatut(), nouveauStatut);

        if (nouveauStatut == StatutSinistre.REFUSE && commentaire == null) {
            throw new RegleMetierException("MOTIF_REFUS_OBLIGATOIRE",
                    "Le motif du refus est obligatoire : indiquez-le dans le commentaire.");
        }
        if (nouveauStatut == StatutSinistre.INDEMNISE) {
            sinistre.setMontantIndemnise(indemnisationService.calculer(sinistre.getMontantEstime(),
                    sinistre.getContrat().getFranchise(), sinistre.getContrat().getPlafond()));
        }

        sinistre.changerStatut(nouveauStatut, AUTEUR_GESTIONNAIRE, commentaire, LocalDateTime.now(clock));
        return SinistreDetailDto.depuis(sinistre);
    }

    private Sinistre trouver(Long id) {
        return sinistreRepository.findById(id)
                .orElseThrow(() -> new RessourceIntrouvableException("SINISTRE_INTROUVABLE",
                        "Aucun sinistre avec l'identifiant " + id + "."));
    }
}

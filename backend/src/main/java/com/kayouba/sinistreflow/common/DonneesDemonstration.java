package com.kayouba.sinistreflow.common;

import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.ContratRepository;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.contrat.TypeContrat;
import com.kayouba.sinistreflow.sinistre.IndemnisationService;
import com.kayouba.sinistreflow.sinistre.RegleDeclarationTardive;
import com.kayouba.sinistreflow.sinistre.Sinistre;
import com.kayouba.sinistreflow.sinistre.SinistreRepository;
import com.kayouba.sinistreflow.sinistre.SinistreService;
import com.kayouba.sinistreflow.sinistre.SinistreWorkflow;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;

import static com.kayouba.sinistreflow.sinistre.StatutSinistre.ACCEPTE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.CLOS;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EN_INSTRUCTION;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EXPERTISE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.INDEMNISE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.REFUSE;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.BRIS_DE_GLACE;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.CATASTROPHE_NATURELLE;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.COLLISION;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.DEGAT_DES_EAUX;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.INCENDIE;
import static com.kayouba.sinistreflow.sinistre.TypeSinistre.VOL;

/**
 * Charge les données de démonstration au démarrage : 4 contrats et 18 sinistres.
 * Les dates sont relatives à aujourd'hui pour que la démo reste cohérente quel que soit le jour.
 * Les règles (workflow, déclaration tardive, indemnisation) sont celles de l'application, pas des valeurs en dur.
 */
@Component
public class DonneesDemonstration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DonneesDemonstration.class);

    /** Nombre de jours entre deux changements de statut dans les historiques générés. */
    private static final int JOURS_ENTRE_ETAPES = 3;

    private final ContratRepository contratRepository;
    private final SinistreRepository sinistreRepository;
    private final RegleDeclarationTardive regleDeclarationTardive;
    private final IndemnisationService indemnisationService;
    private final SinistreWorkflow workflow;
    private final LocalDate aujourdHui;

    public DonneesDemonstration(ContratRepository contratRepository,
                                SinistreRepository sinistreRepository,
                                RegleDeclarationTardive regleDeclarationTardive,
                                IndemnisationService indemnisationService,
                                SinistreWorkflow workflow,
                                Clock clock) {
        this.contratRepository = contratRepository;
        this.sinistreRepository = sinistreRepository;
        this.regleDeclarationTardive = regleDeclarationTardive;
        this.indemnisationService = indemnisationService;
        this.workflow = workflow;
        this.aujourdHui = LocalDate.now(clock);
    }

    @Override
    @Transactional
    public void run(String... args) {
        Contrat autoMarie = contratRepository.save(new Contrat(
                "AUTO-2024-00125", TypeContrat.AUTO, "Marie Durand",
                aujourdHui.minusYears(2), aujourdHui.plusYears(1), StatutContrat.ACTIF,
                EnumSet.of(COLLISION, BRIS_DE_GLACE, VOL, INCENDIE),
                new BigDecimal("300.00"), new BigDecimal("15000.00")));

        Contrat habitationMarie = contratRepository.save(new Contrat(
                "HAB-2023-00478", TypeContrat.HABITATION, "Marie Durand",
                aujourdHui.minusYears(3), aujourdHui.plusYears(1), StatutContrat.ACTIF,
                EnumSet.of(DEGAT_DES_EAUX, INCENDIE, VOL, CATASTROPHE_NATURELLE, BRIS_DE_GLACE),
                new BigDecimal("150.00"), new BigDecimal("50000.00")));

        Contrat autoJean = contratRepository.save(new Contrat(
                "AUTO-2022-00311", TypeContrat.AUTO, "Jean Lefèvre",
                aujourdHui.minusYears(4), aujourdHui.minusMonths(6), StatutContrat.RESILIE,
                EnumSet.of(COLLISION, BRIS_DE_GLACE),
                new BigDecimal("400.00"), new BigDecimal("8000.00")));

        Contrat habitationSophie = contratRepository.save(new Contrat(
                "HAB-2025-00092", TypeContrat.HABITATION, "Sophie Bernard",
                aujourdHui.minusYears(1), aujourdHui.plusYears(1), StatutContrat.ACTIF,
                EnumSet.of(DEGAT_DES_EAUX, INCENDIE, CATASTROPHE_NATURELLE, BRIS_DE_GLACE),
                new BigDecimal("200.00"), new BigDecimal("30000.00")));

        // Marie Durand, contrat auto
        sinistre(autoMarie, COLLISION, 120, 1, "Niort, rond-point de la Mairie",
                "Accrochage à faible vitesse, pare-chocs arrière endommagé.", "1850.00", null,
                EN_INSTRUCTION, EXPERTISE, ACCEPTE, INDEMNISE, CLOS);
        sinistre(autoMarie, BRIS_DE_GLACE, 60, 2, "Autoroute A10, aire de Saint-Léger",
                "Impact de gravillon, pare-brise fissuré sur toute la largeur.", "650.00", null,
                EN_INSTRUCTION, ACCEPTE, INDEMNISE);
        sinistre(autoMarie, VOL, 25, 4, "Niort, parking de la gare",
                "Vol du véhicule stationné pendant la nuit. Plainte déposée au commissariat.", "12500.00", null,
                EN_INSTRUCTION, EXPERTISE);
        sinistre(autoMarie, COLLISION, 45, 6, "Chauray, parking de la zone commerciale",
                "Portière avant droite enfoncée, tiers non identifié.", "980.00",
                "Dommages déjà déclarés et indemnisés lors d'un précédent sinistre.",
                EN_INSTRUCTION, REFUSE);
        sinistre(autoMarie, COLLISION, 6, 0, "La Rochelle, avenue du Général de Gaulle",
                "Choc avec un véhicule tiers lors d'une manœuvre de stationnement. Constat amiable rempli.",
                "2400.00", null);

        // Marie Durand, contrat habitation
        sinistre(habitationMarie, DEGAT_DES_EAUX, 200, 3, "Niort, domicile",
                "Fuite du chauffe-eau, parquet du séjour endommagé.", "3200.00", null,
                EN_INSTRUCTION, EXPERTISE, ACCEPTE, INDEMNISE, CLOS);
        sinistre(habitationMarie, VOL, 100, 1, "Niort, domicile",
                "Cambriolage, vol d'un ordinateur portable et d'une tablette.", "2800.00",
                "Absence de traces d'effraction constatée par l'expert.",
                EN_INSTRUCTION, EXPERTISE, REFUSE);
        sinistre(habitationMarie, INCENDIE, 40, 8, "Niort, domicile",
                "Départ de feu dans la cuisine, hotte et placards détruits.", "8700.00", null,
                EN_INSTRUCTION, EXPERTISE, ACCEPTE);
        sinistre(habitationMarie, CATASTROPHE_NATURELLE, 35, 5, "Niort, domicile",
                "Fissures sur les murs porteurs après un épisode de sécheresse.", "6500.00", null,
                EN_INSTRUCTION, EXPERTISE);
        sinistre(habitationMarie, BRIS_DE_GLACE, 20, 2, "Niort, domicile",
                "Baie vitrée du salon brisée par une branche lors d'une tempête.", "1100.00", null,
                EN_INSTRUCTION, ACCEPTE);
        sinistre(habitationMarie, DEGAT_DES_EAUX, 3, 1, "Niort, domicile",
                "Infiltration par la toiture après un orage, plafond de la chambre taché.", "900.00", null);

        // Jean Lefèvre, contrat auto résilié (sinistres survenus avant la résiliation)
        sinistre(autoJean, COLLISION, 300, 2, "Poitiers, rocade Est",
                "Sortie de route sur chaussée glissante, véhicule fortement endommagé.", "9600.00", null,
                EN_INSTRUCTION, EXPERTISE, ACCEPTE, INDEMNISE, CLOS);
        sinistre(autoJean, BRIS_DE_GLACE, 250, 12, "Poitiers, centre-ville",
                "Vitre latérale arrière brisée.", "320.00", null,
                EN_INSTRUCTION, ACCEPTE, INDEMNISE, CLOS);

        // Sophie Bernard, contrat habitation
        sinistre(habitationSophie, CATASTROPHE_NATURELLE, 90, 4, "Saint-Maixent-l'École, domicile",
                "Inondation du sous-sol après la crue de la Sèvre niortaise.", "15800.00", null,
                EN_INSTRUCTION, EXPERTISE, ACCEPTE, INDEMNISE);
        sinistre(habitationSophie, DEGAT_DES_EAUX, 150, 9, "Saint-Maixent-l'École, domicile",
                "Infiltrations répétées par la toiture.", "4100.00",
                "Défaut d'entretien de la toiture constaté par l'expert, exclu des garanties du contrat.",
                EN_INSTRUCTION, EXPERTISE, REFUSE, CLOS);
        sinistre(habitationSophie, DEGAT_DES_EAUX, 70, 2, "Saint-Maixent-l'École, domicile",
                "Fuite provenant de l'appartement du voisin du dessus.", "1200.00",
                "Origine du sinistre chez un tiers : dossier à transmettre à l'assureur du responsable.",
                EN_INSTRUCTION, REFUSE, CLOS);
        sinistre(habitationSophie, INCENDIE, 15, 1, "Saint-Maixent-l'École, abri de jardin",
                "Incendie de l'abri de jardin et du matériel entreposé.", "2100.00", null,
                EN_INSTRUCTION);
        sinistre(habitationSophie, INCENDIE, 10, 3, "Saint-Maixent-l'École, domicile",
                "Court-circuit dans le tableau électrique, cloison du garage brûlée.", "4300.00", null);

        log.info("Données de démonstration chargées : {} contrats, {} sinistres",
                contratRepository.count(), sinistreRepository.count());
    }

    /**
     * Crée un sinistre puis lui fait suivre un parcours de statuts, un changement tous les 3 jours.
     *
     * @param ilYaJours        nombre de jours entre la survenance et aujourd'hui
     * @param delaiDeclaration nombre de jours entre la survenance et la déclaration
     * @param motifRefus       commentaire utilisé si le parcours passe par REFUSE, sinon null
     * @param parcours         statuts successifs après DECLARE (vide : le dossier reste DECLARE)
     */
    private void sinistre(Contrat contrat, TypeSinistre type, int ilYaJours, int delaiDeclaration,
                          String lieu, String description, String montantEstime, String motifRefus,
                          StatutSinistre... parcours) {
        LocalDate dateSurvenance = aujourdHui.minusDays(ilYaJours);
        LocalDateTime date = dateSurvenance.plusDays(delaiDeclaration).atTime(10, 0);
        boolean tardive = regleDeclarationTardive.estTardive(type, dateSurvenance, date.toLocalDate());

        Sinistre sinistre = new Sinistre(contrat, type, dateSurvenance, lieu, description,
                new BigDecimal(montantEstime), tardive, date);

        for (StatutSinistre statut : List.of(parcours)) {
            date = date.plusDays(JOURS_ENTRE_ETAPES);
            workflow.verifierTransition(sinistre.getStatut(), statut);
            if (date.toLocalDate().isAfter(aujourdHui)) {
                throw new IllegalStateException("Historique de démonstration dans le futur pour : " + description);
            }
            if (statut == INDEMNISE) {
                sinistre.setMontantIndemnise(indemnisationService.calculer(
                        sinistre.getMontantEstime(), contrat.getFranchise(), contrat.getPlafond()));
            }
            String commentaire = (statut == REFUSE) ? motifRefus : commentaireParDefaut(statut);
            sinistre.changerStatut(statut, SinistreService.AUTEUR_GESTIONNAIRE, commentaire, date);
        }

        sinistreRepository.save(sinistre);
        sinistre.attribuerReference();
    }

    private String commentaireParDefaut(StatutSinistre statut) {
        return switch (statut) {
            case EN_INSTRUCTION -> "Prise en charge du dossier.";
            case EXPERTISE -> "Expert missionné pour évaluer les dommages.";
            case ACCEPTE -> "Sinistre couvert par les garanties du contrat.";
            case INDEMNISE -> "Indemnisation calculée et versée au sociétaire.";
            case CLOS -> "Dossier clos.";
            case DECLARE, REFUSE -> throw new IllegalArgumentException("Pas de commentaire par défaut pour " + statut);
        };
    }
}

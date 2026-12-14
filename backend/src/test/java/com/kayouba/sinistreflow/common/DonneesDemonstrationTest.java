package com.kayouba.sinistreflow.common;

import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.ContratRepository;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.sinistre.Sinistre;
import com.kayouba.sinistreflow.sinistre.SinistreRepository;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Démarre l'application complète (le seed s'exécute au démarrage) et vérifie les données chargées.
 * @Transactional permet de parcourir les relations chargées à la demande (contrat, historique).
 */
@SpringBootTest
@Transactional
class DonneesDemonstrationTest {

    @Autowired
    private ContratRepository contratRepository;

    @Autowired
    private SinistreRepository sinistreRepository;

    @Test
    void charge_quatre_contrats_dont_un_resilie() {
        List<Contrat> contrats = contratRepository.findAll();

        assertThat(contrats).hasSize(4);
        assertThat(contrats).filteredOn(c -> c.getStatut() == StatutContrat.RESILIE).hasSize(1);
        assertThat(contrats).filteredOn(c -> c.getTitulaire().equals("Marie Durand")).hasSize(2);
    }

    @Test
    void charge_des_sinistres_sur_tous_les_statuts() {
        List<Sinistre> sinistres = sinistreRepository.findAll();

        assertThat(sinistres).hasSize(18);
        Set<StatutSinistre> statuts = sinistres.stream().map(Sinistre::getStatut).collect(Collectors.toSet());
        assertThat(statuts).containsExactlyInAnyOrder(StatutSinistre.values());
        assertThat(sinistres).filteredOn(Sinistre::isDeclarationTardive).isNotEmpty();
    }

    @Test
    void chaque_sinistre_a_une_reference_et_un_historique_coherent() {
        for (Sinistre sinistre : sinistreRepository.findAll()) {
            assertThat(sinistre.getReference()).matches("SIN-\\d{4}-\\d{6}");

            var historique = sinistre.getHistorique();
            assertThat(historique.get(0).getAncienStatut()).isNull();
            assertThat(historique.get(0).getNouveauStatut()).isEqualTo(StatutSinistre.DECLARE);
            assertThat(historique.get(historique.size() - 1).getNouveauStatut()).isEqualTo(sinistre.getStatut());
            for (int i = 1; i < historique.size(); i++) {
                assertThat(historique.get(i).getAncienStatut()).isEqualTo(historique.get(i - 1).getNouveauStatut());
            }
        }
    }

    @Test
    void le_montant_indemnise_n_est_renseigne_qu_apres_indemnisation() {
        for (Sinistre sinistre : sinistreRepository.findAll()) {
            boolean passeParIndemnise = sinistre.getHistorique().stream()
                    .anyMatch(h -> h.getNouveauStatut() == StatutSinistre.INDEMNISE);
            if (passeParIndemnise) {
                assertThat(sinistre.getMontantIndemnise()).isNotNull();
            } else {
                assertThat(sinistre.getMontantIndemnise()).isNull();
            }
        }
    }

    @Test
    void le_plafond_du_contrat_est_applique() {
        // Sortie de route de Jean Lefèvre : 9600 estimés, franchise 400, plafond 8000
        Sinistre sortieDeRoute = sinistreRepository.findAll().stream()
                .filter(s -> s.getMontantEstime().compareTo(new BigDecimal("9600.00")) == 0)
                .findFirst().orElseThrow();

        assertThat(sortieDeRoute.getMontantIndemnise()).isEqualByComparingTo("8000.00");
    }
}

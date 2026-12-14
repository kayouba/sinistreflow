package com.kayouba.sinistreflow.sinistre;

import com.jayway.jsonpath.JsonPath;
import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.ContratRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Test d'intégration : application complète, vraie base H2 avec les données de démonstration,
 * vrais services. Seul le serveur HTTP est simulé par MockMvc.
 * @Transactional annule les modifications après chaque test : les autres tests retrouvent les données intactes.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ParcoursSinistreIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ContratRepository contratRepository;

    private Long contratId(String numero) {
        return contratRepository.findAll().stream()
                .filter(c -> c.getNumero().equals(numero))
                .map(Contrat::getId)
                .findFirst().orElseThrow();
    }

    private ResultActions declarer(String numeroContrat, String type, LocalDate dateSurvenance, String montant)
            throws Exception {
        String corps = """
                {
                  "contratId": %d,
                  "type": "%s",
                  "dateSurvenance": "%s",
                  "lieu": "Niort",
                  "description": "Sinistre de test",
                  "montantEstime": %s
                }
                """.formatted(contratId(numeroContrat), type, dateSurvenance, montant);
        return mockMvc.perform(post("/api/sinistres").contentType(MediaType.APPLICATION_JSON).content(corps));
    }

    private ResultActions transition(int id, String statut, String commentaire) throws Exception {
        String corps = (commentaire == null)
                ? "{ \"statut\": \"%s\" }".formatted(statut)
                : "{ \"statut\": \"%s\", \"commentaire\": \"%s\" }".formatted(statut, commentaire);
        return mockMvc.perform(post("/api/sinistres/" + id + "/transitions")
                .contentType(MediaType.APPLICATION_JSON).content(corps));
    }

    @Test
    void un_dossier_va_de_la_declaration_a_la_cloture() throws Exception {
        // Contrat auto de Marie Durand : franchise 300, plafond 15 000
        String reponse = declarer("AUTO-2024-00125", "BRIS_DE_GLACE", LocalDate.now().minusDays(1), "2500")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.statut").value("DECLARE"))
                .andExpect(jsonPath("$.montantEstime").value(2500.00))
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(reponse, "$.id");

        transition(id, "EN_INSTRUCTION", null).andExpect(status().isOk());
        transition(id, "ACCEPTE", "Garantie bris de glace acquise").andExpect(status().isOk());
        transition(id, "INDEMNISE", null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.montantIndemnise").value(2200.00));
        transition(id, "CLOS", null).andExpect(status().isOk());

        mockMvc.perform(get("/api/sinistres/" + id))
                .andExpect(jsonPath("$.statut").value("CLOS"))
                .andExpect(jsonPath("$.historique.length()").value(5))
                .andExpect(jsonPath("$.historique[0].auteur").value("Marie Durand"))
                .andExpect(jsonPath("$.historique[2].commentaire").value("Garantie bris de glace acquise"))
                .andExpect(jsonPath("$.historique[4].ancienStatut").value("INDEMNISE"));
        mockMvc.perform(get("/api/sinistres/" + id + "/transitions-possibles"))
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void une_transition_hors_workflow_renvoie_409_et_ne_change_rien() throws Exception {
        String reponse = declarer("AUTO-2024-00125", "COLLISION", LocalDate.now(), "800")
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(reponse, "$.id");

        transition(id, "INDEMNISE", null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("TRANSITION_INTERDITE"));

        mockMvc.perform(get("/api/sinistres/" + id))
                .andExpect(jsonPath("$.statut").value("DECLARE"))
                .andExpect(jsonPath("$.historique.length()").value(1));
    }

    @Test
    void un_refus_sans_motif_renvoie_422_puis_passe_avec_un_motif() throws Exception {
        String reponse = declarer("HAB-2023-00478", "DEGAT_DES_EAUX", LocalDate.now(), "1500")
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(reponse, "$.id");
        transition(id, "EN_INSTRUCTION", null);

        transition(id, "REFUSE", "   ")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("MOTIF_REFUS_OBLIGATOIRE"));
        transition(id, "REFUSE", "Sinistre antérieur à la souscription")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("REFUSE"));
    }

    @Test
    void les_regles_de_declaration_renvoient_422_avec_leur_code() throws Exception {
        declarer("AUTO-2022-00311", "COLLISION", LocalDate.now().minusMonths(8), "500")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("CONTRAT_INACTIF"));
        declarer("AUTO-2024-00125", "DEGAT_DES_EAUX", LocalDate.now(), "500")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("GARANTIE_NON_COUVERTE"));
        declarer("AUTO-2024-00125", "COLLISION", LocalDate.now().minusYears(5), "500")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("HORS_PERIODE"));
        declarer("AUTO-2024-00125", "COLLISION", LocalDate.now().plusDays(1), "500")
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("HORS_PERIODE"));
    }

    @Test
    void la_liste_filtree_et_paginee_utilise_les_donnees_de_demonstration() throws Exception {
        mockMvc.perform(get("/api/sinistres").param("titulaire", "Marie Durand").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(11))
                .andExpect(jsonPath("$.totalPages").value(3))
                .andExpect(jsonPath("$.elements.length()").value(5));
        mockMvc.perform(get("/api/sinistres").param("tardive", "true"))
                .andExpect(jsonPath("$.totalElements").value(5));
        // Recherche libre, insensible à la casse, sur le titulaire ou la référence
        mockMvc.perform(get("/api/sinistres").param("recherche", "BERNARD"))
                .andExpect(jsonPath("$.totalElements").value(5));
        mockMvc.perform(get("/api/sinistres").param("recherche", "000012"))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.elements[0].reference").value("SIN-2026-000012"));
        mockMvc.perform(get("/api/sinistres").param("sort", "montantEstime,desc").param("size", "1"))
                .andExpect(jsonPath("$.elements[0].montantEstime").value(15800.00));
        mockMvc.perform(get("/api/sinistres").param("sort", "inconnu"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(startsWith("Tri impossible sur le champ « inconnu »")));
    }
}

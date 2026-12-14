package com.kayouba.sinistreflow.dashboard;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Vérifie les vraies requêtes agrégées sur les données de démonstration.
 * Valeurs attendues, calculées à la main depuis DonneesDemonstration :
 * 8 dossiers en cours (3 déclarés, 1 en instruction, 2 en expertise, 2 acceptés), dont 2 tardifs ;
 * 12 décisions (8 acceptations, 4 refus) prises 6 ou 9 jours après la déclaration, soit 93 / 12 = 7,75 jours.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DashboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void calcule_les_indicateurs_des_donnees_de_demonstration() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dossiersTotal").value(18))
                .andExpect(jsonPath("$.dossiersEnCours").value(8))
                .andExpect(jsonPath("$.declarationsTardivesEnCours").value(2))
                .andExpect(jsonPath("$.delaiMoyenTraitementJours").value(7.8))
                .andExpect(jsonPath("$.tauxAcceptation").value(66.7))
                .andExpect(jsonPath("$.nombreDecisions").value(12))
                .andExpect(jsonPath("$.nombreAcceptations").value(8))
                .andExpect(jsonPath("$.repartitionParType.length()").value(6))
                .andExpect(jsonPath("$.repartitionParType[0].type").value("COLLISION"))
                .andExpect(jsonPath("$.repartitionParType[0].nombre").value(4));
    }
}

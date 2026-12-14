package com.kayouba.sinistreflow.common;

import com.kayouba.sinistreflow.contrat.ContratController;
import com.kayouba.sinistreflow.contrat.ContratService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Simule la requête de pré-vérification (preflight OPTIONS) qu'un navigateur envoie
 * avant un POST vers une autre origine.
 */
@WebMvcTest(ContratController.class)
@Import(HorlogeConfig.class)
class CorsConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ContratService contratService;

    @Test
    void autorise_le_frontend_vite() throws Exception {
        mockMvc.perform(options("/api/sinistres")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    @Test
    void refuse_une_autre_origine() throws Exception {
        mockMvc.perform(options("/api/sinistres")
                        .header("Origin", "http://site-inconnu.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }
}

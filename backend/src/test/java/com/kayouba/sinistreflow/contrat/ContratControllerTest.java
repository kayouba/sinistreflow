package com.kayouba.sinistreflow.contrat;

import com.kayouba.sinistreflow.common.HorlogeConfig;
import com.kayouba.sinistreflow.common.RessourceIntrouvableException;
import com.kayouba.sinistreflow.contrat.dto.ContratDto;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ContratController.class)
@Import(HorlogeConfig.class)
class ContratControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ContratService contratService;

    @Test
    void liste_les_contrats_d_un_titulaire() throws Exception {
        ContratDto contrat = new ContratDto(1L, "AUTO-2024-00125", TypeContrat.AUTO, "Marie Durand",
                LocalDate.of(2024, 1, 1), LocalDate.of(2027, 1, 1), StatutContrat.ACTIF,
                List.of(TypeSinistre.COLLISION, TypeSinistre.VOL), new BigDecimal("300.00"), new BigDecimal("15000.00"));
        when(contratService.lister("Marie Durand")).thenReturn(List.of(contrat));

        mockMvc.perform(get("/api/contrats").param("titulaire", "Marie Durand"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].numero").value("AUTO-2024-00125"))
                .andExpect(jsonPath("$[0].garanties[1]").value("VOL"))
                .andExpect(jsonPath("$[0].franchise").value(300.00))
                .andExpect(jsonPath("$[0].dateDebut").value("2024-01-01"));
    }

    @Test
    void detail_renvoie_404_si_le_contrat_n_existe_pas() throws Exception {
        when(contratService.detail(99L)).thenThrow(
                new RessourceIntrouvableException("CONTRAT_INTROUVABLE", "Aucun contrat avec l'identifiant 99."));

        mockMvc.perform(get("/api/contrats/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CONTRAT_INTROUVABLE"));
    }
}

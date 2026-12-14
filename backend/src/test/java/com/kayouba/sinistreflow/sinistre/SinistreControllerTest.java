package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.HorlogeConfig;
import com.kayouba.sinistreflow.common.PageResponse;
import com.kayouba.sinistreflow.common.RegleMetierException;
import com.kayouba.sinistreflow.common.RessourceIntrouvableException;
import com.kayouba.sinistreflow.common.TransitionInterditeException;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.contrat.TypeContrat;
import com.kayouba.sinistreflow.contrat.dto.ContratDto;
import com.kayouba.sinistreflow.sinistre.dto.CriteresRecherche;
import com.kayouba.sinistreflow.sinistre.dto.DeclarationRequest;
import com.kayouba.sinistreflow.sinistre.dto.SinistreDetailDto;
import com.kayouba.sinistreflow.sinistre.dto.TransitionRequest;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste uniquement la couche HTTP : routes, désérialisation, Bean Validation, codes de retour
 * et format des erreurs. @WebMvcTest ne démarre que la partie web de Spring ;
 * les services sont remplacés par des mocks (@MockitoBean) dont on choisit le comportement.
 */
@WebMvcTest(SinistreController.class)
@Import(HorlogeConfig.class)
class SinistreControllerTest {

    private static final String DECLARATION_VALIDE = """
            {
              "contratId": 1,
              "type": "COLLISION",
              "dateSurvenance": "2026-06-01",
              "lieu": "Niort",
              "description": "Choc à l'arrière",
              "montantEstime": 1200.00
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DeclarationService declarationService;

    @MockitoBean
    private SinistreService sinistreService;

    private SinistreDetailDto sinistre(StatutSinistre statut) {
        ContratDto contrat = new ContratDto(1L, "AUTO-2024-00125", TypeContrat.AUTO, "Marie Durand",
                LocalDate.of(2024, 1, 1), LocalDate.of(2027, 1, 1), StatutContrat.ACTIF,
                List.of(TypeSinistre.COLLISION), new BigDecimal("300.00"), new BigDecimal("15000.00"));
        return new SinistreDetailDto(42L, "SIN-2026-000042", TypeSinistre.COLLISION,
                LocalDate.of(2026, 6, 1), LocalDate.of(2026, 6, 2), "Niort", "Choc à l'arrière",
                new BigDecimal("1200.00"), null, statut, false, contrat, List.of());
    }

    // ---------- POST /api/sinistres ----------

    @Test
    void declarer_renvoie_201_avec_l_adresse_du_dossier_cree() throws Exception {
        when(declarationService.declarer(any(DeclarationRequest.class))).thenReturn(sinistre(StatutSinistre.DECLARE));

        mockMvc.perform(post("/api/sinistres").contentType(MediaType.APPLICATION_JSON).content(DECLARATION_VALIDE))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/sinistres/42"))
                .andExpect(jsonPath("$.reference").value("SIN-2026-000042"))
                .andExpect(jsonPath("$.statut").value("DECLARE"))
                .andExpect(jsonPath("$.contrat.numero").value("AUTO-2024-00125"));
    }

    @Test
    void declarer_renvoie_400_et_liste_les_champs_invalides() throws Exception {
        String invalide = """
                { "contratId": 1, "type": "COLLISION", "lieu": "", "description": "x", "montantEstime": -5 }
                """;

        mockMvc.perform(post("/api/sinistres").contentType(MediaType.APPLICATION_JSON).content(invalide))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("DONNEES_INVALIDES"))
                .andExpect(jsonPath("$.message").value(allOf(
                        containsString("dateSurvenance : La date de survenance est obligatoire"),
                        containsString("lieu : Le lieu est obligatoire"),
                        containsString("montantEstime : Le montant estimé doit être supérieur à 0"))));

        // La requête est rejetée avant d'atteindre le service
        verify(declarationService, never()).declarer(any());
    }

    @Test
    void declarer_renvoie_400_pour_un_type_de_sinistre_inconnu() throws Exception {
        String typeInconnu = DECLARATION_VALIDE.replace("COLLISION", "TEMPETE");

        mockMvc.perform(post("/api/sinistres").contentType(MediaType.APPLICATION_JSON).content(typeInconnu))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DONNEES_INVALIDES"));
    }

    @Test
    void declarer_renvoie_422_au_format_uniforme_si_une_regle_metier_est_violee() throws Exception {
        when(declarationService.declarer(any())).thenThrow(
                new RegleMetierException("CONTRAT_INACTIF", "Le contrat AUTO-2022-00311 n'est pas actif."));

        mockMvc.perform(post("/api/sinistres").contentType(MediaType.APPLICATION_JSON).content(DECLARATION_VALIDE))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.code").value("CONTRAT_INACTIF"))
                .andExpect(jsonPath("$.message").value("Le contrat AUTO-2022-00311 n'est pas actif."))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.path").value("/api/sinistres"));
    }

    // ---------- GET /api/sinistres et /api/sinistres/{id} ----------

    @Test
    void rechercher_transmet_les_filtres_et_la_pagination_par_defaut() throws Exception {
        when(sinistreService.rechercher(any(), any()))
                .thenReturn(new PageResponse<>(List.of(), 0, 10, 0, 0));

        mockMvc.perform(get("/api/sinistres").param("statut", "EXPERTISE").param("tardive", "true").param("recherche", "  durand "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.elements").isArray())
                .andExpect(jsonPath("$.totalElements").value(0));

        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        verify(sinistreService).rechercher(
                eq(new CriteresRecherche(StatutSinistre.EXPERTISE, null, true, null, "durand")), pageable.capture());
        assertThat(pageable.getValue().getPageNumber()).isZero();
        assertThat(pageable.getValue().getPageSize()).isEqualTo(10);
        assertThat(pageable.getValue().getSort()).isEqualTo(Sort.by(Sort.Direction.DESC, "dateDeclaration"));
    }

    @Test
    void rechercher_renvoie_400_pour_un_statut_inconnu() throws Exception {
        mockMvc.perform(get("/api/sinistres").param("statut", "PAYE"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Valeur invalide pour le paramètre « statut » : PAYE"));
    }

    @Test
    void detail_renvoie_404_si_le_sinistre_n_existe_pas() throws Exception {
        when(sinistreService.detail(999L)).thenThrow(
                new RessourceIntrouvableException("SINISTRE_INTROUVABLE", "Aucun sinistre avec l'identifiant 999."));

        mockMvc.perform(get("/api/sinistres/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("SINISTRE_INTROUVABLE"))
                .andExpect(jsonPath("$.path").value("/api/sinistres/999"));
    }

    @Test
    void detail_renvoie_400_si_l_identifiant_n_est_pas_un_nombre() throws Exception {
        mockMvc.perform(get("/api/sinistres/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DONNEES_INVALIDES"));
    }

    // ---------- Transitions ----------

    @Test
    void changer_statut_renvoie_200_avec_le_dossier_mis_a_jour() throws Exception {
        when(sinistreService.changerStatut(eq(42L), any(TransitionRequest.class)))
                .thenReturn(sinistre(StatutSinistre.EN_INSTRUCTION));

        mockMvc.perform(post("/api/sinistres/42/transitions").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "statut": "EN_INSTRUCTION" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statut").value("EN_INSTRUCTION"));
    }

    @Test
    void changer_statut_renvoie_409_si_la_transition_est_interdite() throws Exception {
        when(sinistreService.changerStatut(eq(42L), any())).thenThrow(new TransitionInterditeException(
                "Transition interdite : un dossier au statut « Déclaré » ne peut pas passer au statut « Accepté »."));

        mockMvc.perform(post("/api/sinistres/42/transitions").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "statut": "ACCEPTE" }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value("TRANSITION_INTERDITE"));
    }

    @Test
    void changer_statut_renvoie_400_si_le_statut_manque() throws Exception {
        mockMvc.perform(post("/api/sinistres/42/transitions").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "commentaire": "Sans statut" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("statut : Le nouveau statut est obligatoire"));
    }

    @Test
    void transitions_possibles_renvoie_la_liste_des_statuts() throws Exception {
        when(sinistreService.transitionsPossibles(42L))
                .thenReturn(EnumSet.of(StatutSinistre.EXPERTISE, StatutSinistre.ACCEPTE, StatutSinistre.REFUSE));

        mockMvc.perform(get("/api/sinistres/42/transitions-possibles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("EXPERTISE"))
                .andExpect(jsonPath("$[1]").value("ACCEPTE"))
                .andExpect(jsonPath("$[2]").value("REFUSE"));
    }
}

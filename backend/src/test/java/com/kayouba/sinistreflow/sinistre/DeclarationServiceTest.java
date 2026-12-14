package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.RegleMetierException;
import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.ContratService;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.contrat.TypeContrat;
import com.kayouba.sinistreflow.sinistre.dto.DeclarationRequest;
import com.kayouba.sinistreflow.sinistre.dto.SinistreDetailDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.EnumSet;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Test unitaire : les dépendances qui touchent la base sont simulées par Mockito.
 * L'horloge est figée au 15 juin 2026 à 10 h, donc « aujourd'hui » est connu.
 */
@ExtendWith(MockitoExtension.class)
class DeclarationServiceTest {

    private static final LocalDate AUJOURD_HUI = LocalDate.of(2026, 6, 15);
    private static final Long CONTRAT_ID = 1L;

    @Mock
    private ContratService contratService;

    @Mock
    private SinistreRepository sinistreRepository;

    private DeclarationService service;

    @BeforeEach
    void preparer() {
        ZoneId zone = ZoneId.of("Europe/Paris");
        Clock horlogeFixe = Clock.fixed(ZonedDateTime.of(AUJOURD_HUI.atTime(10, 0), zone).toInstant(), zone);
        service = new DeclarationService(contratService, sinistreRepository,
                new RegleDeclarationTardive(5, 2), horlogeFixe);
    }

    /** Contrat auto valide du 01/01/2026 au 31/12/2026, sans la garantie dégât des eaux. */
    private Contrat contrat(StatutContrat statut) {
        return new Contrat("AUTO-2026-00001", TypeContrat.AUTO, "Marie Durand",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), statut,
                EnumSet.of(TypeSinistre.COLLISION, TypeSinistre.VOL),
                new BigDecimal("300.00"), new BigDecimal("15000.00"));
    }

    private DeclarationRequest demande(TypeSinistre type, LocalDate dateSurvenance) {
        return new DeclarationRequest(CONTRAT_ID, type, dateSurvenance, "Niort", "Choc à l'arrière",
                new BigDecimal("1200.00"));
    }

    /** Simule la base : à l'enregistrement, le sinistre reçoit un identifiant comme le ferait H2. */
    private void simulerEnregistrement() {
        when(sinistreRepository.save(any(Sinistre.class))).thenAnswer(invocation -> {
            Sinistre sinistre = invocation.getArgument(0);
            ReflectionTestUtils.setField(sinistre, "id", 42L);
            return sinistre;
        });
    }

    @Test
    void declare_un_sinistre_valide() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));
        simulerEnregistrement();

        SinistreDetailDto resultat = service.declarer(demande(TypeSinistre.COLLISION, AUJOURD_HUI.minusDays(1)));

        assertThat(resultat.reference()).isEqualTo("SIN-2026-000042");
        assertThat(resultat.statut()).isEqualTo(StatutSinistre.DECLARE);
        assertThat(resultat.dateDeclaration()).isEqualTo(AUJOURD_HUI);
        assertThat(resultat.declarationTardive()).isFalse();
        assertThat(resultat.montantIndemnise()).isNull();
        assertThat(resultat.historique()).hasSize(1);
        assertThat(resultat.historique().get(0).auteur()).isEqualTo("Marie Durand");
    }

    @Test
    void refuse_un_contrat_inactif() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.RESILIE));

        assertThatThrownBy(() -> service.declarer(demande(TypeSinistre.COLLISION, AUJOURD_HUI.minusDays(1))))
                .isInstanceOf(RegleMetierException.class)
                .hasFieldOrPropertyWithValue("code", "CONTRAT_INACTIF");
        verify(sinistreRepository, never()).save(any());
    }

    @Test
    void refuse_une_survenance_avant_le_debut_du_contrat() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));

        assertThatThrownBy(() -> service.declarer(demande(TypeSinistre.COLLISION, LocalDate.of(2025, 12, 31))))
                .isInstanceOf(RegleMetierException.class)
                .hasFieldOrPropertyWithValue("code", "HORS_PERIODE")
                .hasMessageContaining("du 01/01/2026 au 31/12/2026");
    }

    @Test
    void refuse_une_survenance_dans_le_futur() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));

        assertThatThrownBy(() -> service.declarer(demande(TypeSinistre.COLLISION, AUJOURD_HUI.plusDays(1))))
                .isInstanceOf(RegleMetierException.class)
                .hasFieldOrPropertyWithValue("code", "HORS_PERIODE")
                .hasMessageContaining("futur");
    }

    @Test
    void refuse_une_garantie_non_couverte() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));

        assertThatThrownBy(() -> service.declarer(demande(TypeSinistre.DEGAT_DES_EAUX, AUJOURD_HUI.minusDays(1))))
                .isInstanceOf(RegleMetierException.class)
                .hasFieldOrPropertyWithValue("code", "GARANTIE_NON_COUVERTE")
                .hasMessageContaining("Dégât des eaux");
    }

    @Test
    void accepte_une_declaration_tardive_en_la_signalant() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));
        simulerEnregistrement();

        SinistreDetailDto resultat = service.declarer(demande(TypeSinistre.COLLISION, AUJOURD_HUI.minusDays(6)));

        assertThat(resultat.declarationTardive()).isTrue();
        assertThat(resultat.statut()).isEqualTo(StatutSinistre.DECLARE);
    }

    @Test
    void un_vol_declare_apres_deux_jours_est_tardif() {
        when(contratService.trouver(CONTRAT_ID)).thenReturn(contrat(StatutContrat.ACTIF));
        simulerEnregistrement();

        SinistreDetailDto resultat = service.declarer(demande(TypeSinistre.VOL, AUJOURD_HUI.minusDays(3)));

        assertThat(resultat.declarationTardive()).isTrue();
    }
}

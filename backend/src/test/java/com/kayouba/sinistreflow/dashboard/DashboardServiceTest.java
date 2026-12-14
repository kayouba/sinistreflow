package com.kayouba.sinistreflow.dashboard;

import com.kayouba.sinistreflow.contrat.Contrat;
import com.kayouba.sinistreflow.contrat.StatutContrat;
import com.kayouba.sinistreflow.contrat.TypeContrat;
import com.kayouba.sinistreflow.sinistre.HistoriqueStatut;
import com.kayouba.sinistreflow.sinistre.HistoriqueStatutRepository;
import com.kayouba.sinistreflow.sinistre.Sinistre;
import com.kayouba.sinistreflow.sinistre.SinistreRepository;
import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    private static final LocalDateTime DECLARATION = LocalDateTime.of(2026, 3, 1, 10, 0);

    @Mock
    private SinistreRepository sinistreRepository;

    @Mock
    private HistoriqueStatutRepository historiqueRepository;

    @InjectMocks
    private DashboardService service;

    /** Construit un dossier déclaré le 01/03/2026 et renvoie sa ligne de décision, prise N jours plus tard. */
    private HistoriqueStatut decision(StatutSinistre decision, int joursApresDeclaration) {
        Contrat contrat = new Contrat("AUTO-2026-00001", TypeContrat.AUTO, "Marie Durand",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), StatutContrat.ACTIF,
                EnumSet.of(TypeSinistre.COLLISION), new BigDecimal("300.00"), new BigDecimal("15000.00"));
        Sinistre sinistre = new Sinistre(contrat, TypeSinistre.COLLISION, DECLARATION.toLocalDate().minusDays(1),
                "Niort", "Choc", new BigDecimal("1000.00"), false, DECLARATION);
        sinistre.changerStatut(StatutSinistre.EN_INSTRUCTION, "Gestionnaire", null, DECLARATION.plusDays(1));
        sinistre.changerStatut(decision, "Gestionnaire", "Décision", DECLARATION.plusDays(joursApresDeclaration));
        return sinistre.getHistorique().get(2);
    }

    @Test
    void calcule_le_delai_moyen_et_le_taux_d_acceptation() {
        when(historiqueRepository.findAvecSinistreParNouveauStatut(any())).thenReturn(List.of(
                decision(StatutSinistre.ACCEPTE, 4),
                decision(StatutSinistre.ACCEPTE, 6),
                decision(StatutSinistre.REFUSE, 10)));

        DashboardDto indicateurs = service.calculer();

        // (4 + 6 + 10) / 3 = 6,67 arrondi à 6,7 ; 2 acceptations sur 3 décisions = 66,7 %
        assertThat(indicateurs.delaiMoyenTraitementJours()).isEqualTo(6.7);
        assertThat(indicateurs.tauxAcceptation()).isEqualTo(66.7);
        assertThat(indicateurs.nombreDecisions()).isEqualTo(3);
        assertThat(indicateurs.nombreAcceptations()).isEqualTo(2);
    }

    @Test
    void sans_decision_le_delai_et_le_taux_sont_absents() {
        when(historiqueRepository.findAvecSinistreParNouveauStatut(any())).thenReturn(List.of());

        DashboardDto indicateurs = service.calculer();

        assertThat(indicateurs.delaiMoyenTraitementJours()).isNull();
        assertThat(indicateurs.tauxAcceptation()).isNull();
    }

    @Test
    void la_repartition_contient_tous_les_types_y_compris_a_zero() {
        SinistreRepository.NombreParType vols = new SinistreRepository.NombreParType() {
            @Override
            public TypeSinistre getType() {
                return TypeSinistre.VOL;
            }

            @Override
            public long getNombre() {
                return 3;
            }
        };
        when(sinistreRepository.compterParType()).thenReturn(List.of(vols));

        DashboardDto indicateurs = service.calculer();

        assertThat(indicateurs.repartitionParType()).hasSize(TypeSinistre.values().length);
        assertThat(indicateurs.repartitionParType()).contains(
                new DashboardDto.RepartitionType(TypeSinistre.VOL, 3),
                new DashboardDto.RepartitionType(TypeSinistre.INCENDIE, 0));
    }
}

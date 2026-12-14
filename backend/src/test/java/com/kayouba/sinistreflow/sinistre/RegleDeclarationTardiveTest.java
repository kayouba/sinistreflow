package com.kayouba.sinistreflow.sinistre;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class RegleDeclarationTardiveTest {

    private final RegleDeclarationTardive regle = new RegleDeclarationTardive(5, 2);

    private static final LocalDate SURVENANCE = LocalDate.of(2026, 3, 10);

    @Test
    void declaration_dans_le_delai_general_n_est_pas_tardive() {
        assertThat(regle.estTardive(TypeSinistre.COLLISION, SURVENANCE, SURVENANCE.plusDays(5))).isFalse();
    }

    @Test
    void declaration_au_dela_du_delai_general_est_tardive() {
        assertThat(regle.estTardive(TypeSinistre.COLLISION, SURVENANCE, SURVENANCE.plusDays(6))).isTrue();
    }

    @Test
    void le_vol_a_un_delai_plus_court() {
        assertThat(regle.estTardive(TypeSinistre.VOL, SURVENANCE, SURVENANCE.plusDays(2))).isFalse();
        assertThat(regle.estTardive(TypeSinistre.VOL, SURVENANCE, SURVENANCE.plusDays(3))).isTrue();
    }
}

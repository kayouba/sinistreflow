package com.kayouba.sinistreflow.sinistre;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class IndemnisationServiceTest {

    private final IndemnisationService service = new IndemnisationService();

    private static final BigDecimal FRANCHISE = new BigDecimal("300.00");
    private static final BigDecimal PLAFOND = new BigDecimal("15000.00");

    @Test
    void deduit_la_franchise_du_montant_estime() {
        assertThat(service.calculer(new BigDecimal("1850.00"), FRANCHISE, PLAFOND)).isEqualByComparingTo("1550.00");
    }

    @Test
    void limite_l_indemnisation_au_plafond() {
        assertThat(service.calculer(new BigDecimal("20000.00"), FRANCHISE, PLAFOND)).isEqualByComparingTo("15000.00");
    }

    @Test
    void renvoie_zero_si_le_montant_est_inferieur_a_la_franchise() {
        assertThat(service.calculer(new BigDecimal("200.00"), FRANCHISE, PLAFOND)).isEqualByComparingTo("0");
    }

    @Test
    void renvoie_zero_si_le_montant_est_egal_a_la_franchise() {
        assertThat(service.calculer(new BigDecimal("300.00"), FRANCHISE, PLAFOND)).isEqualByComparingTo("0");
    }
}

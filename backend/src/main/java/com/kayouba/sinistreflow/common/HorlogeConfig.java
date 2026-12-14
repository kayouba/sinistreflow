package com.kayouba.sinistreflow.common;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/**
 * L'heure courante est fournie par un bean Clock au lieu d'appeler LocalDate.now() directement.
 * En test, on injecte une horloge fixe : « aujourd'hui » devient une date connue et les tests sont reproductibles.
 */
@Configuration
public class HorlogeConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}

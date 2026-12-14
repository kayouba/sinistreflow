package com.kayouba.sinistreflow.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Le frontend (Vite, port 5173) et l'API (port 8080) n'ont pas la même origine :
 * le navigateur bloque les appels sauf si l'API autorise explicitement cette origine.
 * Les origines autorisées sont dans application.properties, pour pouvoir les changer selon l'environnement.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final String[] originesAutorisees;

    public CorsConfig(@Value("${sinistreflow.cors.origines-autorisees}") String[] originesAutorisees) {
        this.originesAutorisees = originesAutorisees;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(originesAutorisees)
                .allowedMethods("GET", "POST");
    }
}

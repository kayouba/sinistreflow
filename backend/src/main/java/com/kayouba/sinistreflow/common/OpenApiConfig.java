package com.kayouba.sinistreflow.common;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** En-tête de la documentation Swagger (http://localhost:8080/swagger-ui.html). */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI sinistreFlowOpenApi() {
        return new OpenAPI().info(new Info()
                .title("SinistreFlow API")
                .version("1.0")
                .description("Déclaration et instruction des sinistres. Règles métier simplifiées, à but de démonstration."));
    }
}

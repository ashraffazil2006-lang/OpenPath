package com.openpath.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger UI configuration.
 * Adds a "Authorize" button where a JWT can be pasted to test protected endpoints.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openPathOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("OpenPath API")
                        .version("0.1.0")
                        .description("Day 1 foundation API for OpenPath - Inclusive Learning Access Platform. "
                                + "Use POST /api/auth/login to get a JWT, then click Authorize and paste it."))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}

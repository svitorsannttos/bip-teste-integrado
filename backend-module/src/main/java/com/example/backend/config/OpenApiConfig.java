package com.example.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI beneficiosOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Benefícios API")
                        .description("API REST para gerenciamento de benefícios. " +
                                "Inclui CRUD completo e operação de transferência " +
                                "com proteção contra race conditions via optimistic locking.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Equipe Backend")
                                .email("backend@example.com"))
                        .license(new License()
                                .name("MIT")
                                .url("https://opensource.org/licenses/MIT")));
    }
}

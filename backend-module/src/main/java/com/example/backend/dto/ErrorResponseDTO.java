package com.example.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.List;

@Schema(description = "Detalhes de erro retornados pela API")
public record ErrorResponseDTO(

    @Schema(description = "Código HTTP do erro", example = "422")
    int status,

    @Schema(description = "Descrição curta do erro", example = "Saldo insuficiente")
    String error,

    @Schema(description = "Mensagem detalhada",
            example = "Benefício 1 possui saldo 100.00 insuficiente para transferir 500.00")
    String message,

    @Schema(description = "URI do recurso que gerou o erro", example = "/api/beneficios/transferencia")
    String path,

    @Schema(description = "Momento do erro (ISO 8601)")
    Instant timestamp,

    @Schema(description = "Lista de erros de validação (apenas em 400)")
    List<String> validationErrors

) {
    public ErrorResponseDTO(int status, String error, String message, String path) {
        this(status, error, message, path, Instant.now(), null);
    }
}

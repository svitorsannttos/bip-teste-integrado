package com.example.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Schema(description = "Payload para execução de transferência entre benefícios")
public record TransferenciaRequestDTO(

    @NotNull(message = "ID de origem é obrigatório")
    @Schema(description = "ID do benefício de origem", example = "1",
            requiredMode = Schema.RequiredMode.REQUIRED)
    Long fromId,

    @NotNull(message = "ID de destino é obrigatório")
    @Schema(description = "ID do benefício de destino", example = "2",
            requiredMode = Schema.RequiredMode.REQUIRED)
    Long toId,

    @NotNull(message = "Valor é obrigatório")
    @DecimalMin(value = "0.01", message = "Valor deve ser positivo")
    @Schema(description = "Valor a transferir", example = "100.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    BigDecimal valor

) {}

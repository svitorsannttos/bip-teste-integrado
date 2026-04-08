package com.example.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

@Schema(description = "Payload para criação ou atualização de um benefício")
public record BeneficioRequestDTO(

    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
    @Schema(description = "Nome do benefício", example = "Vale Refeição",
            requiredMode = Schema.RequiredMode.REQUIRED)
    String nome,

    @Size(max = 255, message = "Descrição deve ter no máximo 255 caracteres")
    @Schema(description = "Descrição do benefício", example = "Benefício de alimentação diário")
    String descricao,

    @NotNull(message = "Valor é obrigatório")
    @DecimalMin(value = "0.01", message = "Valor deve ser maior que zero")
    @Schema(description = "Valor monetário do benefício", example = "500.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    BigDecimal valor,

    @Schema(description = "Indica se o benefício está ativo", example = "true", defaultValue = "true")
    Boolean ativo

) {
    public BeneficioRequestDTO {
        if (ativo == null) ativo = Boolean.TRUE;
    }
}

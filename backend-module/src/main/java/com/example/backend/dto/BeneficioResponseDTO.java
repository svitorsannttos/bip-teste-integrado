package com.example.backend.dto;

import com.example.backend.domain.Beneficio;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Representação de um benefício retornado pela API")
public record BeneficioResponseDTO(

    @Schema(description = "Identificador único", example = "1")
    Long id,

    @Schema(description = "Nome do benefício", example = "Vale Refeição")
    String nome,

    @Schema(description = "Descrição do benefício", example = "Benefício de alimentação diário")
    String descricao,

    @Schema(description = "Valor monetário", example = "500.00")
    BigDecimal valor,

    @Schema(description = "Indica se o benefício está ativo", example = "true")
    Boolean ativo,

    @Schema(description = "Versão do registro para optimistic locking", example = "0")
    Long version

) {
    public static BeneficioResponseDTO from(Beneficio b) {
        return new BeneficioResponseDTO(
            b.getId(),
            b.getNome(),
            b.getDescricao(),
            b.getValor(),
            b.getAtivo(),
            b.getVersion()
        );
    }
}

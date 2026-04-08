package com.example.backend.exception;

import java.math.BigDecimal;

public class SaldoInsuficienteException extends RuntimeException {

    private final Long      beneficioId;
    private final BigDecimal saldoAtual;
    private final BigDecimal valorSolicitado;

    public SaldoInsuficienteException(Long beneficioId,
                                      BigDecimal saldoAtual,
                                      BigDecimal valorSolicitado) {
        super(String.format(
            "Benefício %d possui saldo %.2f insuficiente para transferir %.2f",
            beneficioId, saldoAtual, valorSolicitado));
        this.beneficioId     = beneficioId;
        this.saldoAtual      = saldoAtual;
        this.valorSolicitado = valorSolicitado;
    }

    public Long       getBeneficioId()     { return beneficioId; }
    public BigDecimal getSaldoAtual()      { return saldoAtual; }
    public BigDecimal getValorSolicitado() { return valorSolicitado; }
}

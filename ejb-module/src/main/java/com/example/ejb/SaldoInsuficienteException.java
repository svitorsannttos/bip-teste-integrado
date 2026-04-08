package com.example.ejb;

import jakarta.ejb.ApplicationException;

/**
 * Exceção de negócio lançada quando o benefício de origem não possui
 * saldo suficiente para a transferência solicitada.
 *
 * Por que @ApplicationException(rollback=true)?
 * - Por padrão, o container EJB só faz rollback automático em
 *   RuntimeException (system exceptions). Checked exceptions são
 *   consideradas "aplicacionais" e NÃO causam rollback por padrão.
 * - Com rollback=true declaramos explicitamente que esta exceção de
 *   negócio deve reverter a transação corrente — garantindo consistência
 *   mesmo sendo uma checked exception (mais segura na assinatura do método).
 */
@ApplicationException(rollback = true)
public class SaldoInsuficienteException extends Exception {

    private final Long beneficioId;
    private final java.math.BigDecimal saldoAtual;
    private final java.math.BigDecimal valorSolicitado;

    public SaldoInsuficienteException(Long beneficioId,
                                      java.math.BigDecimal saldoAtual,
                                      java.math.BigDecimal valorSolicitado) {
        super(String.format(
            "Benefício %d possui saldo %.2f insuficiente para transferir %.2f",
            beneficioId, saldoAtual, valorSolicitado));
        this.beneficioId = beneficioId;
        this.saldoAtual = saldoAtual;
        this.valorSolicitado = valorSolicitado;
    }

    public Long getBeneficioId() { return beneficioId; }
    public java.math.BigDecimal getSaldoAtual() { return saldoAtual; }
    public java.math.BigDecimal getValorSolicitado() { return valorSolicitado; }
}

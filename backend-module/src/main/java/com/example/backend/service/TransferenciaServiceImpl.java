package com.example.backend.service;

import com.example.backend.domain.Beneficio;
import com.example.backend.exception.BeneficioNaoEncontradoException;
import com.example.backend.exception.SaldoInsuficienteException;
import com.example.backend.repository.BeneficioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Implementação local da TransferenciaService.
 *
 * Replica a lógica corrigida do BeneficioEjbService dentro do contexto
 *
 *  1. Verificação de saldo com BigDecimal.compareTo
 *  2. Optimistic locking via @Version na entidade (mesmo mecanismo)
 *  3. @Transactional com propagação REQUIRED: rollback automático em
 *     RuntimeException (SaldoInsuficienteException estende RuntimeException)
 */
@Service
@Transactional
public class TransferenciaServiceImpl implements TransferenciaService {

    private final BeneficioRepository repository;

    public TransferenciaServiceImpl(BeneficioRepository repository) {
        this.repository = repository;
    }

    @Override
    public void transferir(Long fromId, Long toId, BigDecimal amount) {

        if (fromId == null || toId == null) {
            throw new IllegalArgumentException("IDs de origem e destino são obrigatórios");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Valor da transferência deve ser positivo");
        }
        if (fromId.equals(toId)) {
            throw new IllegalArgumentException("Origem e destino não podem ser o mesmo benefício");
        }

        Beneficio from = repository.findById(fromId)
                .orElseThrow(() -> new BeneficioNaoEncontradoException(fromId));

        Beneficio to = repository.findById(toId)
                .orElseThrow(() -> new BeneficioNaoEncontradoException(toId));

        // --- Verificação de saldo
        if (from.getValor().compareTo(amount) < 0) {
            throw new SaldoInsuficienteException(fromId, from.getValor(), amount);
        }

        // --- Atualização dos saldos -----------------------------------------
        // O dirty-checking do JPA detecta as mudanças e emite UPDATE no commit.
        // O @Version garante que nenhuma outra transação modificou o registro
        // entre o findById e o flush — sem bloquear a linha no banco.
        from.setValor(from.getValor().subtract(amount));
        to.setValor(to.getValor().add(amount));

        repository.save(from);
        repository.save(to);
    }
}

package com.example.ejb;

import jakarta.ejb.Stateless;
import jakarta.ejb.TransactionAttribute;
import jakarta.ejb.TransactionAttributeType;
import jakarta.persistence.EntityManager;
import jakarta.persistence.OptimisticLockException;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;

@Stateless
@TransactionAttribute(TransactionAttributeType.REQUIRED)
public class BeneficioEjbService {

    @PersistenceContext
    private EntityManager em;

    public void transfer(Long fromId, Long toId, BigDecimal amount)
            throws SaldoInsuficienteException {

        // --- Validação de pré-condições (fail-fast) --------------------------
        if (fromId == null || toId == null) {
            throw new IllegalArgumentException("IDs de origem e destino são obrigatórios");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Valor da transferência deve ser positivo");
        }
        if (fromId.equals(toId)) {
            throw new IllegalArgumentException("Origem e destino não podem ser o mesmo benefício");
        }

        // --- Carrega entidades -----------------------------------------------
        // Usando find() simples: o @Version na entidade garante o locking otimista.
        Beneficio from = em.find(Beneficio.class, fromId);
        Beneficio to   = em.find(Beneficio.class, toId);

        if (from == null) {
            throw new IllegalArgumentException("Benefício de origem não encontrado: " + fromId);
        }
        if (to == null) {
            throw new IllegalArgumentException("Benefício de destino não encontrado: " + toId);
        }

        // --- CORREÇÃO 1: Verificação de saldo --------------------------------
        // compareTo retorna negativo se from.getValor() < amount.
        // Não usar < ou == com BigDecimal (boxing/escala diferente geram resultados errados).
        if (from.getValor().compareTo(amount) < 0) {
            throw new SaldoInsuficienteException(fromId, from.getValor(), amount);
        }

        // --- CORREÇÃO 2: Atualização dos saldos ------------------------------
        // O @Version na entidade faz o JPA emitir:
        //   UPDATE BENEFICIO SET VALOR=?, VERSION=version+1 WHERE ID=? AND VERSION=?
        // Se VERSION mudou (outra transação ganhou a corrida), rowCount=0 →
        // o provider lança OptimisticLockException (RuntimeException → rollback automático).
        from.setValor(from.getValor().subtract(amount));
        to.setValor(to.getValor().add(amount));

        // em.merge() é necessário apenas para entidades DETACHED.
        // Como from e to foram carregados nesta mesma transação (estado MANAGED),
        // o dirty-checking do JPA já detecta as mudanças e emite o UPDATE no commit.
        // Mantemos os merges explícitos para clareza e para suportar chamadas
        // onde a entidade possa chegar detached (ex.: passada de outro contexto).
        em.merge(from);
        em.merge(to);

        // --- CORREÇÃO 3: Rollback -------------------------------------------
        // Não é necessário código explícito: o container EJB é responsável por
        // fazer commit ao final do método (sucesso) ou rollback se qualquer
        // exceção marcada com rollback=true / RuntimeException for lançada.
        // SaldoInsuficienteException → @ApplicationException(rollback=true)
        // OptimisticLockException   → RuntimeException (rollback automático)
    }
}

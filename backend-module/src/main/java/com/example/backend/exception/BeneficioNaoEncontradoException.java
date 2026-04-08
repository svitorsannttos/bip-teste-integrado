package com.example.backend.exception;

public class BeneficioNaoEncontradoException extends RuntimeException {

    private final Long id;

    public BeneficioNaoEncontradoException(Long id) {
        super("Benefício não encontrado: id=" + id);
        this.id = id;
    }

    public Long getId() { return id; }
}

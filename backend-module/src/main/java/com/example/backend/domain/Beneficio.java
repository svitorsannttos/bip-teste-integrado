package com.example.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "BENEFICIO")
public class Beneficio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(length = 255)
    private String descricao;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;

    @Column(nullable = false)
    private Boolean ativo = Boolean.TRUE;

    @Version
    @Column(nullable = false)
    private Long version = 0L;

    public Beneficio() {}

    // --- Getters / Setters ---------------------------------------------------

    public Long getId()                  { return id; }
    public void setId(Long id)           { this.id = id; }

    public String getNome()              { return nome; }
    public void setNome(String nome)     { this.nome = nome; }

    public String getDescricao()         { return descricao; }
    public void setDescricao(String d)   { this.descricao = d; }

    public BigDecimal getValor()         { return valor; }
    public void setValor(BigDecimal v)   { this.valor = v; }

    public Boolean getAtivo()            { return ativo; }
    public void setAtivo(Boolean ativo)  { this.ativo = ativo; }

    public Long getVersion()             { return version; }
}

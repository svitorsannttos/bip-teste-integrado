package com.example.backend.service;

import java.math.BigDecimal;

public interface TransferenciaService {

    void transferir(Long fromId, Long toId, BigDecimal amount);
}

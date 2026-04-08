package com.example.backend.service;

import com.example.backend.dto.BeneficioRequestDTO;
import com.example.backend.dto.BeneficioResponseDTO;
import com.example.backend.dto.TransferenciaRequestDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface BeneficioService {

    Page<BeneficioResponseDTO> listar(String nome, Pageable pageable);

    BeneficioResponseDTO buscarPorId(Long id);

    BeneficioResponseDTO criar(BeneficioRequestDTO dto);

    BeneficioResponseDTO atualizar(Long id, BeneficioRequestDTO dto);

    void deletar(Long id);

    void transferir(TransferenciaRequestDTO dto);

}

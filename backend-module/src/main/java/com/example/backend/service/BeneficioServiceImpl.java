package com.example.backend.service;

import com.example.backend.domain.Beneficio;
import com.example.backend.dto.BeneficioRequestDTO;
import com.example.backend.dto.BeneficioResponseDTO;
import com.example.backend.dto.TransferenciaRequestDTO;
import com.example.backend.exception.BeneficioNaoEncontradoException;
import com.example.backend.repository.BeneficioRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BeneficioServiceImpl implements BeneficioService {

    private final BeneficioRepository  repository;
    private final TransferenciaService transferenciaService;

    public BeneficioServiceImpl(BeneficioRepository repository,
                                TransferenciaService transferenciaService) {
        this.repository       = repository;
        this.transferenciaService = transferenciaService;
    }

    @Override
    public Page<BeneficioResponseDTO> listar(String nome, Pageable pageable) {
        return repository.findByNomeContaining(nome, pageable)
                .map(BeneficioResponseDTO::from);
    }

    @Override
    public BeneficioResponseDTO buscarPorId(Long id) {
        return repository.findById(id)
                .map(BeneficioResponseDTO::from)
                .orElseThrow(() -> new BeneficioNaoEncontradoException(id));
    }

    @Override
    @Transactional
    public BeneficioResponseDTO criar(BeneficioRequestDTO dto) {
        Beneficio beneficio = toEntity(dto);
        return BeneficioResponseDTO.from(repository.save(beneficio));
    }

    @Override
    @Transactional
    public BeneficioResponseDTO atualizar(Long id, BeneficioRequestDTO dto) {
        Beneficio existente = repository.findById(id)
                .orElseThrow(() -> new BeneficioNaoEncontradoException(id));

        existente.setNome(dto.nome());
        existente.setDescricao(dto.descricao());
        existente.setValor(dto.valor());
        existente.setAtivo(dto.ativo());

        return BeneficioResponseDTO.from(repository.save(existente));
    }

    @Override
    @Transactional
    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw new BeneficioNaoEncontradoException(id);
        }
        repository.deleteById(id);
    }

    @Override
    @Transactional
    public void transferir(TransferenciaRequestDTO dto) {
        transferenciaService.transferir(dto.fromId(), dto.toId(), dto.valor());
    }

    private static Beneficio toEntity(BeneficioRequestDTO dto) {
        Beneficio b = new Beneficio();
        b.setNome(dto.nome());
        b.setDescricao(dto.descricao());
        b.setValor(dto.valor());
        b.setAtivo(dto.ativo()); // compact constructor garante não-nulo
        return b;
    }
}

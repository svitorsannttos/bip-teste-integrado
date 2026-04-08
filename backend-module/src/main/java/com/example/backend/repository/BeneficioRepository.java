package com.example.backend.repository;

import com.example.backend.domain.Beneficio;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface BeneficioRepository extends JpaRepository<Beneficio, Long> {

    @Query("""
            SELECT b FROM Beneficio b
            WHERE (:nome IS NULL OR LOWER(b.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
            ORDER BY b.nome ASC
            """)
    Page<Beneficio> findByNomeContaining(@Param("nome") String nome, Pageable pageable);
}

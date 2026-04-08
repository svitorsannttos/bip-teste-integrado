package com.example.backend;

import com.example.backend.domain.Beneficio;
import com.example.backend.repository.BeneficioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@DisplayName("Beneficio — Integração HTTP ponta-a-ponta")
class BeneficioTest {

    @Autowired MockMvc          mvc;
    @Autowired BeneficioRepository repository;

    private Beneficio beneficioA;
    private Beneficio beneficioB;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        beneficioA = repository.save(criarBeneficio("Beneficio A", new BigDecimal("1000.00")));
        beneficioB = repository.save(criarBeneficio("Beneficio B", new BigDecimal("500.00")));
    }

    @AfterEach
    void tearDown() {
        repository.deleteAll();
    }

    @Test
    @Order(1)
    @DisplayName("GET /api/beneficios → 200 com lista paginada")
    void deveListarBeneficios() throws Exception {
        mvc.perform(get("/api/beneficios").accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(2)))
            .andExpect(jsonPath("$.totalElements").value(2))
            .andExpect(jsonPath("$.content[0].nome").value("Beneficio A"));
    }

    @Test
    @Order(2)
    @DisplayName("GET /api/beneficios/{id} → 200 com dados corretos")
    void deveBuscarPorId() throws Exception {
        mvc.perform(get("/api/beneficios/" + beneficioA.getId())
                .accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(beneficioA.getId()))
            .andExpect(jsonPath("$.nome").value("Beneficio A"))
            .andExpect(jsonPath("$.valor").value(1000.00))
            .andExpect(jsonPath("$.version").isNumber());
    }

    @Test
    @Order(3)
    @DisplayName("POST /api/beneficios → 201 com novo recurso")
    void deveCriarBeneficio() throws Exception {
        String body = """
                {"nome":"Novo Beneficio","valor":250.00,"ativo":true}
                """;

        mvc.perform(post("/api/beneficios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isNumber())
            .andExpect(jsonPath("$.nome").value("Novo Beneficio"))
            .andExpect(jsonPath("$.valor").value(250.00));
    }

    @Test
    @Order(4)
    @DisplayName("POST /api/beneficios → 400 quando valor negativo")
    void deveRejeitarValorNegativo() throws Exception {
        String body = """
                {"nome":"Teste","valor":-1.00}
                """;

        mvc.perform(post("/api/beneficios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isBadRequest());
    }

    @Test
    @Order(5)
    @DisplayName("PUT /api/beneficios/{id} → 200 com dados atualizados")
    void deveAtualizarBeneficio() throws Exception {
        String body = """
                {"nome":"Atualizado","descricao":"Nova desc","valor":999.00,"ativo":true}
                """;

        mvc.perform(put("/api/beneficios/" + beneficioA.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Atualizado"))
            .andExpect(jsonPath("$.valor").value(999.00));
    }

    @Test
    @Order(6)
    @DisplayName("DELETE /api/beneficios/{id} → 204 No Content")
    void deveDeletarBeneficio() throws Exception {
        mvc.perform(delete("/api/beneficios/" + beneficioA.getId()))
            .andExpect(status().isNoContent());

        // Confirma que foi removido do banco
        mvc.perform(get("/api/beneficios/" + beneficioA.getId()))
            .andExpect(status().isNotFound());
    }

    @Test
    @Order(7)
    @DisplayName("POST /transferencia → 204 e saldos atualizados no banco")
    void deveTransferirEAtualizarSaldos() throws Exception {
        String body = String.format(
            "{\"fromId\":%d,\"toId\":%d,\"valor\":300.00}",
            beneficioA.getId(), beneficioB.getId());

        mvc.perform(post("/api/beneficios/transferencia")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isNoContent());

        // Verifica saldos no banco via GET
        mvc.perform(get("/api/beneficios/" + beneficioA.getId()))
            .andExpect(jsonPath("$.valor").value(700.00));

        mvc.perform(get("/api/beneficios/" + beneficioB.getId()))
            .andExpect(jsonPath("$.valor").value(800.00));
    }

    private static Beneficio criarBeneficio(String nome, BigDecimal valor) {
        Beneficio b = new Beneficio();
        b.setNome(nome);
        b.setValor(valor);
        b.setAtivo(true);
        return b;
    }
}

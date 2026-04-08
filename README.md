# Desafio Fullstack Integrado — Benefícios

Solução completa em camadas (DB → EJB → Backend → Frontend) para o desafio técnico de gerenciamento de benefícios.

---

## Versões

| Ferramenta       | Versão mínima | Observação                          |
|------------------|---------------|-------------------------------------|
| Java (JDK)       | 17            | `java -version`                     |
| Maven            | 3.9+          | `mvn -version`                      |
| Node.js          | 18+           | `node -v`                           |
| npm              | 9+            | `npm -v`                            |
| Angular CLI      | 17            | `npm i -g @angular/cli@17`          |
| Banco de dados   | H2 (embutido) | Sem instalação — em memória         |

---

## Estrutura do repositório

```
bip-teste-integrado/
├── db/
│   ├── schema.sql                 # DDL da tabela BENEFICIO
│   └── seed.sql                   # Dados iniciais (2 registros)
├── ejb-module/                    # Bug corrigido
│   ├── pom.xml
│   └── src/main/java/com/example/ejb/
│       ├── Beneficio.java            # Entidade JPA com @Version
│       ├── BeneficioEjbService.java  # Serviço EJB corrigido
│       └── SaldoInsuficienteException.java
├── backend-module/                # API REST
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/example/backend/
│       │   ├── BeneficioController.java
│       │   ├── config/OpenApiConfig.java
│       │   ├── domain/Beneficio.java
│       │   ├── dto/               # BeneficioRequestDTO, ResponseDTO, TransferenciaRequestDTO, ErrorResponseDTO
│       │   ├── exception/         # GlobalExceptionHandler, exceções de negócio
│       │   ├── repository/BeneficioRepository.java
│       │   └── service/           # BeneficioService, BeneficioServiceImpl, TransferenciaPort, LocalTransferenciaAdapter
│       └── test/                  
└── frontend/                      # Angular 17
    ├── package.json
    ├── angular.json
    └── src/app/
        ├── core/                  # CoreModule — interceptors, serviços globais
        ├── shared/                # SharedModule — Material, pipes, loading spinner
        └── features/beneficios/   # BeneficiosModule — lazy loaded
```

---

## Como rodar localmente

### Passo 1 — Backend (Spring Boot)

```bash
cd backend-module
mvn clean spring-boot:run
```

A API sobe em `http://localhost:8080`. O banco H2 é criado em memória automaticamente — nenhuma instalação de banco é necessária.

Recursos disponíveis após subir:
- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **OpenAPI JSON:** http://localhost:8080/api-docs
- **H2 Console:** http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:mem:beneficiosdb`
  - Usuário: `sa` | Senha: *(em branco)*

### Passo 2 — Frontend (Angular)

Em um **novo terminal** (com o backend já rodando):

```bash
cd frontend
npm install        # instala dependências (apenas na primeira vez)
npm start          # serve em http://localhost:4200
```

O `proxy.conf.json` redireciona chamadas de `/api` → `http://localhost:8080/api`, então o frontend fala com o backend sem nenhuma configuração adicional.

Rotas disponíveis:
- `/beneficios` — listagem com busca e paginação
- `/beneficios/novo` — criar benefício
- `/beneficios/:id/editar` — editar benefício
- `/beneficios/transferencia` — fluxo de transferência com confirmação

---

## Endpoints da API

| Método   | URL                              | Descrição                       | Status de retorno        |
|----------|----------------------------------|---------------------------------|--------------------------|
| `GET`    | `/api/beneficios`                | Listar com paginação e filtro   | `200`                    |
| `GET`    | `/api/beneficios/{id}`           | Buscar por ID                   | `200`, `404`             |
| `POST`   | `/api/beneficios`                | Criar novo benefício            | `201`, `400`             |
| `PUT`    | `/api/beneficios/{id}`           | Atualizar benefício             | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/beneficios/{id}`           | Excluir benefício               | `204`, `404`             |
| `POST`   | `/api/beneficios/transferencia`  | Executar transferência via EJB  | `204`, `400`, `404`, `409`, `422` |

Formato de erro padronizado (RFC 7807 simplificado):
```json
{
  "status": 422,
  "error": "Saldo insuficiente",
  "message": "Benefício 1 possui saldo 100.00 insuficiente para transferir 500.00",
  "path": "/api/beneficios/transferencia",
  "timestamp": "2024-01-15T10:30:00Z",
  "validationErrors": null
}
```

---

## Como o bug foi corrigido

### O bug original

```java
// BeneficioEjbService.java (versão com bug)
public void transfer(Long fromId, Long toId, BigDecimal amount) {
    Beneficio from = em.find(Beneficio.class, fromId);
    Beneficio to   = em.find(Beneficio.class, toId);

    // BUG 1: sem verificação → saldo pode ficar negativo
    from.setValor(from.getValor().subtract(amount));
    to.setValor(to.getValor().add(amount));

    // BUG 2: sem @Version → duas threads podem ler o mesmo saldo
    //        e ambas subtrairem (lost update)
    em.merge(from);
    em.merge(to);
    // BUG 3: exceção após o primeiro merge não reverte o primeiro
}
```

### Problema 1 — Saldo negativo

**Causa:** O método subtraía `amount` sem verificar se `from.getValor() >= amount`.

**Correção:**
```java
if (from.getValor().compareTo(amount) < 0) {
    throw new SaldoInsuficienteException(fromId, from.getValor(), amount);
}
```
`compareTo` é obrigatório para `BigDecimal` — o operador `<` compara referências, não valores decimais.

### Problema 2 — Race condition (lost update)

**Causa:** Duas transações concorrentes podiam:
1. Ambas lerem `saldo = 1000`
2. Ambas calcularem `1000 - 300 = 700`
3. Ambas salvarem `700`, quando o saldo deveria ser `400`

**Correção:** A coluna `VERSION BIGINT DEFAULT 0` já existia no schema. Bastou adicionar `@Version` na entidade:

```java
@Version
@Column(nullable = false)
private Long version = 0L;
```

O JPA passa a emitir:
```sql
-- Antes (bug): sobrescreve qualquer modificação concorrente
UPDATE BENEFICIO SET VALOR = 700 WHERE ID = 1

-- Depois (corrigido): falha se outra transação já modificou
UPDATE BENEFICIO SET VALOR = 700, VERSION = 1 WHERE ID = 1 AND VERSION = 0
-- rowCount = 0 → JPA lança OptimisticLockException → rollback automático
```

### Problema 3 — Rollback incompleto

**Causa:** Sem `@TransactionAttribute` explícito e sem `@ApplicationException(rollback=true)`, uma exceção após o primeiro `em.merge(from)` não garantia rollback do `from` já modificado.

**Correção (EJB):**
```java
@ApplicationException(rollback = true)   // checked exception → força rollback
public class SaldoInsuficienteException extends Exception { ... }

@TransactionAttribute(REQUIRED)          // garante transação ativa
@Stateless
public class BeneficioEjbService { ... }
```
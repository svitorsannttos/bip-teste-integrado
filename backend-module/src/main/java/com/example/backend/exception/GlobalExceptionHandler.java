package com.example.backend.exception;

import com.example.backend.dto.ErrorResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Tratamento centralizado de exceções para todos os controllers.
 *
 * Estratégia de mapeamento:
 *   BeneficioNaoEncontradoException  → 404 Not Found
 *   SaldoInsuficienteException       → 422 Unprocessable Entity
 *   MethodArgumentNotValidException  → 400 Bad Request (com lista de erros de campo)
 *   OptimisticLockingFailureException→ 409 Conflict (race condition)
 *   IllegalArgumentException         → 400 Bad Request
 *   Exception                        → 500 Internal Server Error
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BeneficioNaoEncontradoException.class)
    public ResponseEntity<ErrorResponseDTO> handleNotFound(
            BeneficioNaoEncontradoException ex,
            HttpServletRequest request) {

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponseDTO(
                        HttpStatus.NOT_FOUND.value(),
                        "Recurso não encontrado",
                        ex.getMessage(),
                        request.getRequestURI()));
    }

    @ExceptionHandler(SaldoInsuficienteException.class)
    public ResponseEntity<ErrorResponseDTO> handleSaldoInsuficiente(
            SaldoInsuficienteException ex,
            HttpServletRequest request) {

        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(new ErrorResponseDTO(
                        HttpStatus.UNPROCESSABLE_ENTITY.value(),
                        "Saldo insuficiente",
                        ex.getMessage(),
                        request.getRequestURI()));
    }

    /**
     * Bean Validation (@Valid) → retorna lista de todos os campos inválidos,
     * facilitando a exibição de mensagens no frontend.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        List<String> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .sorted()
                .collect(Collectors.toList());

        return ResponseEntity.badRequest().body(new ErrorResponseDTO(
                HttpStatus.BAD_REQUEST.value(),
                "Dados inválidos",
                "Corrija os campos indicados em validationErrors",
                request.getRequestURI(),
                java.time.Instant.now(),
                errors));
    }

    /**
     * Race condition: duas transações tentaram atualizar o mesmo registro.
     * O cliente deve recarregar o recurso e tentar novamente.
     */
    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponseDTO> handleOptimisticLock(
            OptimisticLockingFailureException ex,
            HttpServletRequest request) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponseDTO(
                        HttpStatus.CONFLICT.value(),
                        "Conflito de versão",
                        "O recurso foi modificado por outra operação. Recarregue e tente novamente.",
                        request.getRequestURI()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponseDTO> handleIllegalArgument(
            IllegalArgumentException ex,
            HttpServletRequest request) {

        return ResponseEntity.badRequest()
                .body(new ErrorResponseDTO(
                        HttpStatus.BAD_REQUEST.value(),
                        "Argumento inválido",
                        ex.getMessage(),
                        request.getRequestURI()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleGeneric(
            Exception ex,
            HttpServletRequest request) {

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponseDTO(
                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "Erro interno",
                        "Ocorreu um erro inesperado. Contate o suporte.",
                        request.getRequestURI()));
    }
}

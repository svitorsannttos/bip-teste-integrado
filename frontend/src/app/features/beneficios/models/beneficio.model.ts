/** Benefício retornado pela API (BeneficioResponseDTO) */
export interface Beneficio {
  id: number;
  nome: string;
  descricao?: string;
  valor: number;
  ativo: boolean;
  version: number;
}

/** Payload de criação/atualização (BeneficioRequestDTO) */
export interface BeneficioRequest {
  nome: string;
  descricao?: string;
  valor: number;
  ativo: boolean;
}

/** Página paginada (Spring Page<T>) */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;        // página atual (0-based)
  first: boolean;
  last: boolean;
}

/** Envelope de erro (ErrorResponseDTO) */
export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  validationErrors?: string[];
}

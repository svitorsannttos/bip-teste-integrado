import { Injectable } from '@angular/core';
import {
  HttpRequest, HttpHandler, HttpEvent,
  HttpInterceptor, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(private notification: NotificationService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const message = this.resolveMessage(error);
        this.notification.error(message);
        return throwError(() => error);
      })
    );
  }

  private resolveMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Sem conexão com o servidor. Verifique sua rede.';
    }

    // Tenta usar a mensagem do backend (ErrorResponseDTO.message)
    const backendMessage: string = error.error?.message;

    switch (error.status) {
      case 400:
        return backendMessage || 'Dados inválidos. Verifique os campos e tente novamente.';
      case 404:
        return backendMessage || 'Recurso não encontrado.';
      case 409:
        return 'Conflito de versão. Recarregue a página e tente novamente.';
      case 422:
        return backendMessage || 'Operação não pôde ser realizada.';
      case 500:
        return 'Erro interno do servidor. Tente novamente em instantes.';
      default:
        return backendMessage || `Erro inesperado (${error.status}).`;
    }
  }
}

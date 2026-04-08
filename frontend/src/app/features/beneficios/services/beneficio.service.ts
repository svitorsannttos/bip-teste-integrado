import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  Beneficio, BeneficioRequest, PageResponse
} from '../models/beneficio.model';
import { TransferenciaRequest } from '../models/transferencia.model';

@Injectable({ providedIn: 'root' })
export class BeneficioService {

  private readonly url = `${environment.apiUrl}/beneficios`;

  constructor(private http: HttpClient) {}

  listar(nome?: string | null, page = 0, size = 10): Observable<PageResponse<Beneficio>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', 'nome,asc');

    if (nome?.trim()) {
      params = params.set('nome', nome.trim());
    }

    return this.http.get<PageResponse<Beneficio>>(this.url, { params });
  }

  buscarPorId(id: number): Observable<Beneficio> {
    return this.http.get<Beneficio>(`${this.url}/${id}`);
  }

  criar(dto: BeneficioRequest): Observable<Beneficio> {
    return this.http.post<Beneficio>(this.url, dto);
  }

  atualizar(id: number, dto: BeneficioRequest): Observable<Beneficio> {
    return this.http.put<Beneficio>(`${this.url}/${id}`, dto);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  transferir(dto: TransferenciaRequest): Observable<void> {
    return this.http.post<void>(`${this.url}/transferencia`, dto);
  }
}

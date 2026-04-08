import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule, HttpTestingController
} from '@angular/common/http/testing';
import { BeneficioService } from './beneficio.service';
import { environment } from '../../../../environments/environment';
import { Beneficio, PageResponse } from '../models/beneficio.model';

describe('BeneficioService', () => {
  let service: BeneficioService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/beneficios`;

  const fakeBeneficio: Beneficio = {
    id: 1, nome: 'Beneficio A', valor: 1000, ativo: true, version: 0
  };

  const fakePage: PageResponse<Beneficio> = {
    content: [fakeBeneficio],
    totalElements: 1, totalPages: 1, size: 10, number: 0,
    first: true, last: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BeneficioService]
    });
    service  = TestBed.inject(BeneficioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());  // garante que não há requisições pendentes

  // -------------------------------------------------------------------------
  // listar
  // -------------------------------------------------------------------------

  it('deve fazer GET /beneficios com parâmetros de paginação', () => {
    service.listar(null, 0, 10).subscribe(page => {
      expect(page.content.length).toBe(1);
      expect(page.content[0].nome).toBe('Beneficio A');
    });

    const req = httpMock.expectOne(r =>
      r.url === baseUrl && r.params.get('page') === '0'
    );
    expect(req.request.method).toBe('GET');
    req.flush(fakePage);
  });

  it('deve incluir parâmetro nome quando fornecido', () => {
    service.listar('Vale', 0, 10).subscribe();

    const req = httpMock.expectOne(r =>
      r.url === baseUrl && r.params.get('nome') === 'Vale'
    );
    req.flush(fakePage);
  });

  it('não deve incluir parâmetro nome quando vazio', () => {
    service.listar('', 0, 10).subscribe();

    const req = httpMock.expectOne(r => r.url === baseUrl);
    expect(req.request.params.has('nome')).toBeFalse();
    req.flush(fakePage);
  });

  // -------------------------------------------------------------------------
  // buscarPorId
  // -------------------------------------------------------------------------

  it('deve fazer GET /beneficios/1', () => {
    service.buscarPorId(1).subscribe(b => {
      expect(b.id).toBe(1);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(fakeBeneficio);
  });

  // -------------------------------------------------------------------------
  // criar
  // -------------------------------------------------------------------------

  it('deve fazer POST /beneficios com o payload correto', () => {
    const payload = { nome: 'Novo', valor: 200, ativo: true };
    service.criar(payload).subscribe(b => expect(b.id).toBe(1));

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...fakeBeneficio, ...payload });
  });

  // -------------------------------------------------------------------------
  // atualizar
  // -------------------------------------------------------------------------

  it('deve fazer PUT /beneficios/1', () => {
    const payload = { nome: 'Atualizado', valor: 300, ativo: false };
    service.atualizar(1, payload).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...fakeBeneficio, ...payload });
  });

  // -------------------------------------------------------------------------
  // deletar
  // -------------------------------------------------------------------------

  it('deve fazer DELETE /beneficios/1', () => {
    service.deletar(1).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  // -------------------------------------------------------------------------
  // transferir
  // -------------------------------------------------------------------------

  it('deve fazer POST /beneficios/transferencia', () => {
    const dto = { fromId: 1, toId: 2, valor: 100 };
    service.transferir(dto).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/transferencia`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});

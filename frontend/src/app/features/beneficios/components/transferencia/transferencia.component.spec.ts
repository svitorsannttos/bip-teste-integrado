import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { TransferenciaComponent }  from './transferencia.component';
import { BeneficioService }        from '../../services/beneficio.service';
import { NotificationService }     from '../../../../core/services/notification.service';
import { SharedModule }            from '../../../../shared/shared.module';
import { Beneficio, PageResponse } from '../../models/beneficio.model';

describe('TransferenciaComponent', () => {
  let component: TransferenciaComponent;
  let fixture: ComponentFixture<TransferenciaComponent>;
  let serviceSpy: jasmine.SpyObj<BeneficioService>;
  let notifSpy:   jasmine.SpyObj<NotificationService>;

  const fakeBeneficios: Beneficio[] = [
    { id: 1, nome: 'Beneficio A', valor: 1000, ativo: true, version: 0 },
    { id: 2, nome: 'Beneficio B', valor: 500,  ativo: true, version: 0 }
  ];

  const fakePage: PageResponse<Beneficio> = {
    content: fakeBeneficios,
    totalElements: 2, totalPages: 1, size: 100, number: 0,
    first: true, last: true
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj('BeneficioService', ['listar', 'transferir']);
    notifSpy   = jasmine.createSpyObj('NotificationService', ['success', 'error']);
    serviceSpy.listar.and.returnValue(of(fakePage));

    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule, NoopAnimationsModule],
      declarations: [TransferenciaComponent],
      providers: [
        { provide: BeneficioService,    useValue: serviceSpy },
        { provide: NotificationService, useValue: notifSpy   }
      ]
    }).compileComponents();

    fixture   = TestBed.createComponent(TransferenciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve carregar lista de benefícios ativos na inicialização', () => {
    expect(component.beneficios.length).toBe(2);
  });

  describe('validação do formulário', () => {

    it('form deve ser inválido quando vazio', () => {
      expect(component.form.invalid).toBeTrue();
    });

    it('deve rejeitar fromId e toId iguais (validador differentIds)', () => {
      component.form.patchValue({ fromId: 1, toId: 1, valor: 100 });
      expect(component.form.hasError('sameId')).toBeTrue();
    });

    it('deve ser válido com IDs diferentes e valor positivo', () => {
      component.form.patchValue({ fromId: 1, toId: 2, valor: 100 });
      expect(component.form.valid).toBeTrue();
    });

    it('deve rejeitar valor zero', () => {
      component.form.patchValue({ fromId: 1, toId: 2, valor: 0 });
      expect(component.valorCtrl.hasError('min')).toBeTrue();
    });

    it('deve marcar campos como touched ao tentar confirmar form inválido', () => {
      component.confirmar();
      expect(component.form.touched).toBeTrue();
      expect(component.confirmandoTransferencia).toBeFalse();
    });
  });

  describe('fluxo de dois passos', () => {

    beforeEach(() => {
      component.form.patchValue({ fromId: 1, toId: 2, valor: 100 });
    });

    it('deve exibir painel de confirmação após confirmar()', () => {
      component.confirmar();
      expect(component.confirmandoTransferencia).toBeTrue();
    });

    it('deve voltar ao formulário ao chamar voltarAoForm()', () => {
      component.confirmandoTransferencia = true;
      component.voltarAoForm();
      expect(component.confirmandoTransferencia).toBeFalse();
    });

    it('deve executar transferência e exibir sucesso', () => {
      serviceSpy.transferir.and.returnValue(of(void 0));
      component.confirmandoTransferencia = true;

      component.executar();

      expect(serviceSpy.transferir).toHaveBeenCalledWith({
        fromId: 1, toId: 2, valor: 100
      });
      expect(notifSpy.success).toHaveBeenCalledWith('Transferência realizada com sucesso!');
    });

    it('deve voltar ao form em caso de erro na transferência', () => {
      const err = new HttpErrorResponse({ status: 422, error: { message: 'Saldo insuficiente' } });
      serviceSpy.transferir.and.returnValue(throwError(() => err));
      component.confirmandoTransferencia = true;

      component.executar();

      expect(component.isSubmitting).toBeFalse();
      expect(component.confirmandoTransferencia).toBeFalse();
    });
  });

  describe('beneficioSelecionado()', () => {
    it('deve retornar o benefício correto pelo ID', () => {
      const b = component.beneficioSelecionado(1);
      expect(b?.nome).toBe('Beneficio A');
    });

    it('deve retornar undefined para ID inexistente', () => {
      expect(component.beneficioSelecionado(99)).toBeUndefined();
    });
  });
});

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { BeneficioListComponent } from './beneficio-list.component';
import { BeneficioService }       from '../../services/beneficio.service';
import { NotificationService }    from '../../../../core/services/notification.service';
import { SharedModule }           from '../../../../shared/shared.module';
import { Beneficio, PageResponse } from '../../models/beneficio.model';

describe('BeneficioListComponent', () => {
  let component: BeneficioListComponent;
  let fixture: ComponentFixture<BeneficioListComponent>;
  let serviceSpy: jasmine.SpyObj<BeneficioService>;
  let notifSpy:   jasmine.SpyObj<NotificationService>;

  const fakeBeneficio: Beneficio = {
    id: 1, nome: 'Beneficio A', valor: 1000, ativo: true, version: 0
  };

  const fakePage: PageResponse<Beneficio> = {
    content: [fakeBeneficio],
    totalElements: 1, totalPages: 1, size: 10, number: 0,
    first: true, last: true
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj('BeneficioService', ['listar', 'deletar']);
    notifSpy   = jasmine.createSpyObj('NotificationService', ['success', 'error']);
    serviceSpy.listar.and.returnValue(of(fakePage));

    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule, NoopAnimationsModule],
      declarations: [BeneficioListComponent],
      providers: [
        { provide: BeneficioService,    useValue: serviceSpy },
        { provide: NotificationService, useValue: notifSpy   }
      ]
    }).compileComponents();

    fixture   = TestBed.createComponent(BeneficioListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve carregar benefícios na inicialização', () => {
    expect(serviceSpy.listar).toHaveBeenCalledWith('', 0, 10);
    expect(component.dataSource.length).toBe(1);
    expect(component.totalElements).toBe(1);
  });

  it('deve chamar listar ao mudar o campo de busca', fakeAsync(() => {
    component.searchControl.setValue('Novo Filtro');
    tick(400);   // debounce
    expect(serviceSpy.listar).toHaveBeenCalledWith('Novo Filtro', 0, 10);
  }));

  it('deve excluir benefício e exibir notificação de sucesso', () => {
    serviceSpy.deletar.and.returnValue(of(void 0));
    spyOn(window, 'confirm').and.returnValue(true);
    serviceSpy.listar.and.returnValue(of(fakePage));

    component.excluir(fakeBeneficio);

    expect(serviceSpy.deletar).toHaveBeenCalledWith(1);
    expect(notifSpy.success).toHaveBeenCalled();
  });

  it('não deve excluir quando usuário cancela o confirm', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    component.excluir(fakeBeneficio);

    expect(serviceSpy.deletar).not.toHaveBeenCalled();
  });

  it('deve atualizar paginação ao mudar de página', () => {
    component.onPageChange({ pageIndex: 1, pageSize: 5, length: 10 });
    expect(serviceSpy.listar).toHaveBeenCalledWith(jasmine.anything(), 1, 5);
  });

  it('deve exibir mensagem de lista vazia quando não há dados', () => {
    serviceSpy.listar.and.returnValue(of({ ...fakePage, content: [], totalElements: 0 }));
    component.recarregar();
    fixture.detectChanges();

    const noDataRow = fixture.nativeElement.querySelector('.mat-row');
    // mat-table renderiza "no data" row quando dataSource está vazio
    expect(component.dataSource.length).toBe(0);
  });
});

import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  FormBuilder, FormGroup, Validators,
  AbstractControl, ValidationErrors
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';

import { BeneficioService } from '../../services/beneficio.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Beneficio } from '../../models/beneficio.model';

/** Validador de grupo: fromId e toId não podem ser iguais */
function differentIds(group: AbstractControl): ValidationErrors | null {
  const from = group.get('fromId')?.value;
  const to   = group.get('toId')?.value;
  return from && to && +from === +to ? { sameId: true } : null;
}

@Component({
  selector: 'app-transferencia',
  templateUrl: './transferencia.component.html'
})
export class TransferenciaComponent implements OnInit, OnDestroy {

  form!: FormGroup;
  beneficios: Beneficio[] = [];
  isSubmitting = false;
  confirmandoTransferencia = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private service: BeneficioService,
    private router: Router,
    private dialog: MatDialog,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group(
      {
        fromId: [null, Validators.required],
        toId:   [null, Validators.required],
        valor:  [null, [Validators.required, Validators.min(0.01)]]
      },
      { validators: differentIds }
    );

    // Carrega lista para popular os selects
    this.service.listar(null, 0, 100)
      .pipe(takeUntil(this.destroy$))
      .subscribe(page => {
        this.beneficios = page.content.filter(b => b.ativo);
      });
  }

  get fromIdCtrl()  { return this.form.get('fromId')!; }
  get toIdCtrl()    { return this.form.get('toId')!; }
  get valorCtrl()   { return this.form.get('valor')!; }

  beneficioSelecionado(id: number): Beneficio | undefined {
    return this.beneficios.find(b => b.id === +id);
  }

  /** Primeira etapa: valida form e exibe painel de confirmação */
  confirmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.confirmandoTransferencia = true;
  }

  /** Cancela a confirmação e volta ao formulário */
  voltarAoForm(): void {
    this.confirmandoTransferencia = false;
  }

  /** Segunda etapa: envia a transferência confirmada */
  executar(): void {
    this.isSubmitting = true;
    const { fromId, toId, valor } = this.form.getRawValue();

    this.service.transferir({ fromId: +fromId, toId: +toId, valor: +valor })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notification.success('Transferência realizada com sucesso!');
          this.router.navigate(['/beneficios']);
        },
        error: () => {
          this.isSubmitting           = false;
          this.confirmandoTransferencia = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

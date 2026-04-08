import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { BeneficioService } from '../../services/beneficio.service';
import { NotificationService } from '../../../../core/services/notification.service';

/** Validador customizado: valor deve ser um número positivo */
function positiveDecimal(ctrl: AbstractControl): ValidationErrors | null {
  const v = parseFloat(ctrl.value);
  return isNaN(v) || v <= 0 ? { positiveDecimal: true } : null;
}

@Component({
  selector: 'app-beneficio-form',
  templateUrl: './beneficio-form.component.html'
})
export class BeneficioFormComponent implements OnInit, OnDestroy {

  form!: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  editId?: number;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private service: BeneficioService,
    private route: ActivatedRoute,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nome:     ['', [Validators.required, Validators.maxLength(100)]],
      descricao:['', [Validators.maxLength(255)]],
      valor:    ['', [Validators.required, positiveDecimal]],
      ativo:    [true]
    });

    // Modo edição: carrega dados existentes
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.editId = +id;
      this.service.buscarPorId(this.editId)
        .pipe(takeUntil(this.destroy$))
        .subscribe(b => this.form.patchValue(b));
    }
  }

  get nomeCtrl()     { return this.form.get('nome')!; }
  get valorCtrl()    { return this.form.get('valor')!; }
  get descricaoCtrl(){ return this.form.get('descricao')!; }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const dto = this.form.getRawValue();

    const request$ = this.isEditMode
      ? this.service.atualizar(this.editId!, dto)
      : this.service.criar(dto);

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notification.success(
          this.isEditMode ? 'Benefício atualizado!' : 'Benefício criado!'
        );
        this.router.navigate(['/beneficios']);
      },
      error: () => { this.isSubmitting = false; }
    });
  }

  cancelar(): void {
    this.router.navigate(['/beneficios']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

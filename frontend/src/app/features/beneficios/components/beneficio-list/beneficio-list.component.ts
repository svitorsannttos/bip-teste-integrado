import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { FormControl } from '@angular/forms';
import {
  Subject, debounceTime, distinctUntilChanged, takeUntil, switchMap, startWith
} from 'rxjs';

import { BeneficioService } from '../../services/beneficio.service';
import { Beneficio, PageResponse } from '../../models/beneficio.model';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-beneficio-list',
  templateUrl: './beneficio-list.component.html'
})
export class BeneficioListComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns = ['nome', 'descricao', 'valor', 'ativo', 'acoes'];
  dataSource: Beneficio[] = [];
  totalElements = 0;
  pageSize = 10;
  currentPage = 0;

  searchControl = new FormControl<string>('');
  isLoading = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private service: BeneficioService,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(nome => {
        this.isLoading = true;
        this.currentPage = 0;
        return this.service.listar(nome, 0, this.pageSize);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data: PageResponse<Beneficio>) => {
        this.dataSource    = data.content;
        this.totalElements = data.totalElements;
        this.isLoading     = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize    = event.pageSize;
    this.isLoading   = true;

    this.service.listar(this.searchControl.value, event.pageIndex, event.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: PageResponse<Beneficio>) => {
          this.dataSource    = data.content;
          this.totalElements = data.totalElements;
          this.isLoading     = false;
        },
        error: () => { this.isLoading = false; }
      });
  }

  novo(): void {
    this.router.navigate(['/beneficios', 'novo']);
  }

  editar(beneficio: Beneficio): void {
    this.router.navigate(['/beneficios', beneficio.id, 'editar']);
  }

  excluir(beneficio: Beneficio): void {
    if (!confirm(`Excluir "${beneficio.nome}"?`)) return;

    this.service.deletar(beneficio.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.notification.success(`"${beneficio.nome}" excluído com sucesso.`);
        this.recarregar();
      }
      // Erros tratados globalmente pelo ErrorInterceptor
    });
  }

  recarregar(): void {
    this.service.listar(this.searchControl.value, this.currentPage, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: PageResponse<Beneficio>) => {
        this.dataSource    = data.content;
        this.totalElements = data.totalElements;
        this.isLoading     = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

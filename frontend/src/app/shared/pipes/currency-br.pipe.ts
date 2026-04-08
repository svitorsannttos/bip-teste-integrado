import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formata número como moeda brasileira: R$ 1.234,56
 * Uso no template: {{ beneficio.valor | currencyBr }}
 */
@Pipe({ name: 'currencyBr' })
export class CurrencyBrPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null) return '—';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }
}

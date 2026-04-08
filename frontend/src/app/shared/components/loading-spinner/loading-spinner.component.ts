import { Component, Input } from '@angular/core';

/**
 * Spinner inline reutilizável para estados de carregamento locais.
 * O spinner global da app usa o LoadingService diretamente no AppComponent.
 * Use este para carregamentos específicos de seção (ex.: dentro de um card).
 */
@Component({
  selector: 'app-loading-spinner',
  template: `
    <div style="display: flex; justify-content: center; padding: 32px;">
      <mat-progress-spinner
        [mode]="'indeterminate'"
        [diameter]="diameter">
      </mat-progress-spinner>
    </div>
  `
})
export class LoadingSpinnerComponent {
  @Input() diameter = 40;
}

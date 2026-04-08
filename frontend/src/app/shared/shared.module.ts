import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

// Angular Material — re-exportado para que os feature modules não precisem importar individualmente
import { MatToolbarModule }         from '@angular/material/toolbar';
import { MatButtonModule }          from '@angular/material/button';
import { MatIconModule }            from '@angular/material/icon';
import { MatTableModule }           from '@angular/material/table';
import { MatPaginatorModule }       from '@angular/material/paginator';
import { MatSortModule }            from '@angular/material/sort';
import { MatFormFieldModule }       from '@angular/material/form-field';
import { MatInputModule }           from '@angular/material/input';
import { MatCardModule }            from '@angular/material/card';
import { MatDialogModule }          from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule }           from '@angular/material/chips';
import { MatTooltipModule }         from '@angular/material/tooltip';
import { MatSelectModule }          from '@angular/material/select';
import { MatSlideToggleModule }     from '@angular/material/slide-toggle';

import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { CurrencyBrPipe }          from './pipes/currency-br.pipe';

const MATERIAL_MODULES = [
  MatToolbarModule, MatButtonModule, MatIconModule,
  MatTableModule, MatPaginatorModule, MatSortModule,
  MatFormFieldModule, MatInputModule, MatCardModule,
  MatDialogModule, MatProgressSpinnerModule, MatChipsModule,
  MatTooltipModule, MatSelectModule, MatSlideToggleModule
];

@NgModule({
  declarations: [LoadingSpinnerComponent, CurrencyBrPipe],
  imports: [CommonModule, ...MATERIAL_MODULES],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    LoadingSpinnerComponent,
    CurrencyBrPipe,
    ...MATERIAL_MODULES
  ]
})
export class SharedModule {}

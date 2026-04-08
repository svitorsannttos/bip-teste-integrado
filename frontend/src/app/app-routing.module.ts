import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'beneficios',
    // BeneficiosModule carregado de forma lazy (code splitting automático)
    loadChildren: () =>
      import('./features/beneficios/beneficios.module').then(m => m.BeneficiosModule)
  },
  { path: '', redirectTo: 'beneficios', pathMatch: 'full' },
  { path: '**', redirectTo: 'beneficios' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}

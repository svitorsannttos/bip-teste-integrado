import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { BeneficioListComponent }  from './components/beneficio-list/beneficio-list.component';
import { BeneficioFormComponent }  from './components/beneficio-form/beneficio-form.component';
import { TransferenciaComponent }  from './components/transferencia/transferencia.component';

const routes: Routes = [
  { path: '',              component: BeneficioListComponent },
  { path: 'novo',          component: BeneficioFormComponent },
  { path: ':id/editar',    component: BeneficioFormComponent },
  { path: 'transferencia', component: TransferenciaComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BeneficiosRoutingModule {}

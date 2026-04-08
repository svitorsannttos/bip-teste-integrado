import { NgModule } from '@angular/core';

import { SharedModule }           from '../../shared/shared.module';
import { BeneficiosRoutingModule } from './beneficios-routing.module';

import { BeneficioListComponent }  from './components/beneficio-list/beneficio-list.component';
import { BeneficioFormComponent }  from './components/beneficio-form/beneficio-form.component';
import { TransferenciaComponent }  from './components/transferencia/transferencia.component';
import { BeneficioCardComponent }  from './components/beneficio-card/beneficio-card.component';

@NgModule({
  declarations: [
    BeneficioListComponent,
    BeneficioFormComponent,
    TransferenciaComponent,
    BeneficioCardComponent
  ],
  imports: [
    SharedModule,
    BeneficiosRoutingModule
  ]
})
export class BeneficiosModule {}

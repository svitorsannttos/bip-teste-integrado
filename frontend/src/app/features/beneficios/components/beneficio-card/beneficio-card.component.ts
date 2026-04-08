import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Beneficio } from '../../models/beneficio.model';

@Component({
  selector: 'app-beneficio-card',
  templateUrl: './beneficio-card.component.html'
})
export class BeneficioCardComponent {
  @Input({ required: true }) beneficio!: Beneficio;

  @Output() editar  = new EventEmitter<Beneficio>();
  @Output() excluir = new EventEmitter<Beneficio>();
}

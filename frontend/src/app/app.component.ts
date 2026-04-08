import { Component } from '@angular/core';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  readonly isLoading$ = this.loadingService.isLoading$;

  constructor(private loadingService: LoadingService) {}
}

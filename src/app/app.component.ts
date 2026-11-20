import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ExpandingResultTableComponent } from './view/expanding-result-table/expanding-result-table.component';

@Component({
  selector: 'app-root',
  imports: [ExpandingResultTableComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly title = inject(Title);

  constructor() {
    this.title.setTitle('Exliquid Dashboard');
  }
}

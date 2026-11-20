import { Component, input, output } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-date-selector',
  imports: [MatDatepickerModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field subscriptSizing="dynamic">
      <mat-label>Report date</mat-label>
      <input
        matInput
        [matDatepicker]="picker"
        [value]="value()"
        (dateChange)="$event.value && valueChange.emit($event.value)"
      />
      <mat-datepicker-toggle matIconSuffix [for]="picker" />
      <mat-datepicker #picker />
    </mat-form-field>
  `,
})
export class DateSelectorComponent {
  readonly value = input.required<Date>();
  readonly valueChange = output<Date>();
}

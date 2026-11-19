import { Component, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ICD10 } from '../../model/icd10';

/** Restricts the counts to the selected ICD-10 groups. Empty = all diagnoses. */
@Component({
  selector: 'app-diagnosis-filter',
  imports: [MatFormFieldModule, MatSelectModule],
  template: `
    <mat-form-field subscriptSizing="dynamic" class="field">
      <mat-label>Only count diagnoses</mat-label>
      <mat-select
        multiple
        placeholder="All diagnoses"
        [value]="value()"
        [disabled]="disabled()"
        (selectionChange)="valueChange.emit($event.value)"
      >
        <mat-select-trigger>
          @if (value().length === 1) {
          {{ value()[0] }}
          } @else {
          {{ value().length }} diagnoses }
        </mat-select-trigger>
        @for (d of diagnoses; track d.code) {
        <mat-option [value]="d.code">{{ d['ICD-10_group'] }}</mat-option>
        }
      </mat-select>
    </mat-form-field>
  `,
  styles: `
    .field {
      width: 100%;
    }
  `,
})
export class DiagnosisFilterComponent {
  readonly value = input<string[]>([]);
  readonly disabled = input(false);
  readonly valueChange = output<string[]>();

  readonly diagnoses = ICD10;
}

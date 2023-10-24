import { Component, EventEmitter, Output } from '@angular/core';
import { ICD10 } from '../../model/icd10';

@Component({
  selector: 'app-diagnosis-filter',
  templateUrl: './diagnosis-filter.component.html',
  styleUrls: ['./diagnosis-filter.component.css'],
})
export class DiagnosisFilterComponent {
  selectedDiagnosis: string[] = [];

  @Output()
  filterEvent: EventEmitter<string[]> = new EventEmitter();

  diagnosis = ICD10;

  changeFilter() {
    this.filterEvent.emit(this.selectedDiagnosis);
  }
}

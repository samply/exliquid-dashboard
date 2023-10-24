import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-date-selector',
  templateUrl: './date-selector.component.html',
  styleUrls: ['./date-selector.component.css'],
})
export class DateSelectorComponent {
  compareDate = false;
  firstDate: Date = new Date('2022-01-01');
  secondDate: Date = new Date();
  outdate: Date = new Date();

  @Output()
  toggleCompareData: EventEmitter<Date> = new EventEmitter();

  toggleCompare(): void {
    this.toggleCompareData.emit(this.secondDate);
  }
}

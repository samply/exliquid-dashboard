import { Component, EventEmitter, Output, OnInit } from '@angular/core';

@Component({
  selector: 'app-date-selector',
  templateUrl: './date-selector.component.html',
  styleUrls: ['./date-selector.component.css'],
})
export class DateSelectorComponent implements OnInit {
  compareDate = true;
  firstDate: Date = new Date('2023-02-21');
  secondDate: Date = new Date('2022-12-31');

  @Output()
  toggleCompareData: EventEmitter<boolean> = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  toggleCompare(): void {
    this.toggleCompareData.emit(this.compareDate);
  }
}

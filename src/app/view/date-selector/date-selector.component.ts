import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-date-selector',
  templateUrl: './date-selector.component.html',
  styleUrls: ['./date-selector.component.css'],
})
export class DateSelectorComponent implements OnInit {
  compareDate = false;
  firstDate: Date = new Date('2022-01-01');
  secondDate: Date = new Date();
  outdate: Date = new Date();

  @Output()
  toggleCompareData: EventEmitter<Date> = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  toggleCompare(): void {
    console.log(this.firstDate)
    console.log(this.secondDate)

    this.toggleCompareData.emit(this.secondDate);
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpandingResultTableComponent } from './expanding-result-table.component';

describe('ExpandingResultTableComponent', () => {
  let component: ExpandingResultTableComponent;
  let fixture: ComponentFixture<ExpandingResultTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExpandingResultTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpandingResultTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

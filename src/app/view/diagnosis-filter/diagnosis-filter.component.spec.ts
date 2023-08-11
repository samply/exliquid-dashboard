import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisFilterComponent } from './diagnosis-filter.component';

describe('DiagnosisFilterComponent', () => {
  let component: DiagnosisFilterComponent;
  let fixture: ComponentFixture<DiagnosisFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiagnosisFilterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

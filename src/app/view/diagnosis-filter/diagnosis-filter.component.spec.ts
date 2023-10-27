import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MultiSelectModule } from 'primeng/multiselect';

import { DiagnosisFilterComponent } from './diagnosis-filter.component';

describe('DiagnosisFilterComponent', () => {
  let component: DiagnosisFilterComponent;
  let select: MultiSelectModule;
  let fixture: ComponentFixture<DiagnosisFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DiagnosisFilterComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisFilterComponent);
    select = TestBed.createComponent(MultiSelectModule)
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideNativeDateAdapter()],
    }).compileComponents();
  });

  it('should set the title to "Exliquid Dashboard"', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title.getTitle()).toEqual(
      'Exliquid Dashboard'
    );
  });
});

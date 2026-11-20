import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideNativeDateAdapter(),
    // Swedish locale formats dates as yyyy-MM-dd, which is what the dashboard showed before.
    { provide: MAT_DATE_LOCALE, useValue: 'sv-SE' },
  ],
};

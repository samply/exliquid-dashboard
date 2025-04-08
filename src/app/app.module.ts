import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { MainComponent } from './main/main.component';

import { environment } from 'src/environments/environment';
import { staticCatalogue } from 'src/assets/catalogue';

import { ImageModule } from 'primeng/image';

import { MessageService } from 'primeng/api';

import { ToastModule } from 'primeng/toast';

import {
  CATALOGUE_FETCHER_TOKEN,
  ChipTransformPipe,
  LensCoreModule,
  QUERY_TRANSLATOR_TOKEN,
  RESULT_TRANSFORMER_TOKEN,
  STATIC_CATALOGUE_TOKEN,
  TypescriptCatalogueFetcherService,
} from '@samply/lens-core';

import { CqlTranslatorService } from './service/cql-translator.service';

import { MeasurePassthroughService } from '@samply/lens-core/cql';

import { SearchBarModule } from '@samply/lens-components/search-bar';
import { CriteriaCatalogueModule } from '@samply/lens-components/criteria-catalogue';
import { ResultSummaryBarModule } from '@samply/lens-components/result-summary-bar';
import { ResultRendererGridModule } from '@samply/lens-components/result-renderer-grid';
import { SingleResultRendererModule } from '@samply/lens-components/single-result-renderer';
import { ChartJsModule } from '@samply/lens-components/chart-js';
import { ExpandingResultTableComponent } from './view/expanding-result-table/expanding-result-table.component';
import { DiagnosisFilterComponent } from './view/diagnosis-filter/diagnosis-filter.component';
import { DateSelectorComponent } from './view/date-selector/date-selector.component';
import { CalendarModule } from 'primeng/calendar';
import { MultiSelectModule } from 'primeng/multiselect';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { MessagesModule } from 'primeng/messages';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { FormsModule } from '@angular/forms';
import { ProgressBarModule } from 'primeng/progressbar';
import { CheckboxModule } from 'primeng/checkbox';


const routes: Routes = [{ path: '', component: MainComponent }];

@NgModule({
  declarations: [
    AppComponent,
    MainComponent,
    ExpandingResultTableComponent,
    DiagnosisFilterComponent,
    DateSelectorComponent,
  ],
  imports: [
    BrowserModule,
    SearchBarModule,
    ToastModule,
    ProgressBarModule,
    CriteriaCatalogueModule,
    ResultSummaryBarModule,
    ResultRendererGridModule,
    BrowserAnimationsModule,
    LensCoreModule.forRoot(environment.lensConfig),
    ImageModule,
    PanelModule,
    MessagesModule,
    SingleResultRendererModule,
    RouterModule.forRoot(routes),
    ChartJsModule,
    ButtonModule,
    BadgeModule,
    CheckboxModule,
    FormsModule,
    TableModule,
    MultiSelectModule,
    CalendarModule,
    BrowserAnimationsModule,
    ToggleButtonModule,
  ],
  providers: [
    {
      provide: QUERY_TRANSLATOR_TOKEN,
      useClass: CqlTranslatorService,
    },
    {
      provide: RESULT_TRANSFORMER_TOKEN,
      useClass: MeasurePassthroughService,
    },
    {
      provide: CATALOGUE_FETCHER_TOKEN,
      useClass: TypescriptCatalogueFetcherService,
    },
    {
      provide: STATIC_CATALOGUE_TOKEN,
      useValue: staticCatalogue,
    },
    MessageService,
    ChipTransformPipe,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

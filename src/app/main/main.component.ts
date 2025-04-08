import { Component } from '@angular/core';

import { ResultRenderer } from '@samply/lens-core';
import { ExpandingResultTableComponent } from '../view/expanding-result-table/expanding-result-table.component';

const DIAGNOSIS_REGEX = /C|D0|D4|D37|D38|D39/gm;

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
})
export class MainComponent {

  public exliquidTable = new ResultRenderer(
    'exliquid',
    [{ key: 'patients' }],
    ExpandingResultTableComponent,
    { clickDisabled: true }
  );
}

// `ng build` replaces this file with `environment.prod.ts` (see `fileReplacements` in angular.json).

import { SITES } from '../app/model/sites';
import { SpotConfig } from '../app/service/spot.service';

export const environment = {
  production: false,
  spot: {
    url: 'http://localhost:8055/',
    sites: SITES.map((site) => site.id),
  } as SpotConfig,
};

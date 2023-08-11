// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import {
  LensConfig
} from '@samply/lens-core';
import { Blaze } from '@samply/lens-core/cql';
import { exliquid, exliquid2 } from 'src/assets/measures';

export const environment = {
  production: false,
  lensConfig: new LensConfig(
    [new Blaze('blaze', new URL('http://localhost:8080'))],
    [
      exliquid,
      exliquid2
    ],
    false,
    "EXLIQUID_STRAT_DEF_IN_INITIAL_POPULATION"
  ),
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.

// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { LensConfig } from '@samply/lens-core';
import { Beam } from '@samply/lens-core/cql';
import { exliquid, exliquid2 } from 'src/assets/measures';

export const environment = {
  production: false,
  lensConfig: new LensConfig(
    [
      new Beam(
        'broker.ccp-it.dktk.dkfz.de',
        new URL('https://dashboard.exliquid.ccp-it.dktk.dkfz.de/backend/'),
        [
          'mannheim',
          'freiburg',
          'muenchen-tum',
          'frankfurt',
          'berlin',
          'dresden',
          'mainz',
          'muenchen-lmu',
          'essen',
        ]
      ),
    ],
    [exliquid, exliquid2],
    true,
    'EXLIQUID_STRAT_DEF_IN_INITIAL_POPULATION',
    "codesystem SampleMaterialType: 'https://fhir.bbmri.de/CodeSystem/SampleMaterialType'\n"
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

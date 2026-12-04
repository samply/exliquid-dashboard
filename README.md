# Exliquid Dashboard

Shows the PIs of the EXLIQUID sites how many patients and liquid-biopsy samples
each site has, broken down by diagnosis and sample type.

The dashboard sends one CQL query through [Spot](https://github.com/samply/spot)
and [Beam](https://github.com/samply/beam) to [Focus](https://github.com/samply/focus)
at each site and renders the returned FHIR MeasureReports. It does not use Samply.Lens.

## Where things are
- [exliquid-query.ts](./src/app/service/exliquid-query.ts)
  Builds the CQL (the `EXLIQUID_*` tokens are expanded by Focus at the sites) and the Focus query envelope.
- [spot.service.ts](./src/app/service/spot.service.ts)
  Sends the query to [samply/spot](https://github.com/samply/spot) and collects the results (Server-Sent Events).
- [aggregate.ts](./src/app/model/aggregate.ts)
  Turns the MeasureReports into the table rows.
- [sites.ts](./src/app/model/sites.ts)
  The queried sites and their display names.
- [environment.ts](./src/environments/environment.ts) / [environment.prod.ts](./src/environments/environment.prod.ts)
  Spot URL and sites for development and production builds.

## Run the development server
Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Vitest](https://vitest.dev).

### Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/cli) page.

# Exliquid Dashboard

This project holds the Exliquid Dashboard based on [samply.lens](https://github.com/samply/lens).

## Development Environment
@todo
<!-- 
The [docker-compose.dev.yml](./docker-compose.dev.yml) will provide you with a blaze instance to which the demo application will automatically connect.
So getting started with the demo is as easy as installing all dependencies
``` shell
npm install
```

then starting the dev environment
``` shell
docker-compose -f ./docker-compose.dev.yml up -d 
```

and finally running the demo application
``` shell
npm run start
```
-->

## Some Files you should see as usage reference
- [app.module.ts](./src/app/app.module.ts)
  In this file you can define the translator to use and more.
- [main.component.ts](./src/app/main/main.component.ts)
  In this file you can adjust the displayed diagrams
- [environment.ts](./src/environments/environment.ts)
  Defines the target services for builds in development
- [environment.prod.ts](./src/environments/environment.prod.ts)
  Defines the target services for the production version of lens (used in Docker Image)

## What is Samply.Lens?
This question is best answered by reading the README on [Samply.Lens Repository](https://github.com/samply/lens) 


## Run the development server
Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests
  
Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

### Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

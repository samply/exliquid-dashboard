import { SITES } from '../app/model/sites';
import { SpotConfig } from '../app/service/spot.service';

export const environment = {
  production: true,
  spot: {
    url: 'https://dashboard.exliquid.ccp-it.dktk.dkfz.de/backend/',
    sites: SITES.map((site) => site.id),
  } as SpotConfig,
};

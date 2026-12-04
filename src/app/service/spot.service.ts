import { Injectable } from '@angular/core';
import { Observable, Subscriber } from 'rxjs';
import { environment } from '../../environments/environment';
import { fromBase64 } from './exliquid-query';

export interface SpotConfig {
  /** Base URL of samply/spot (POST /beam, Server-Sent Events on GET /beam/{id}). */
  url: string;
  /** Beam proxy names of the sites to query. */
  sites: string[];
}

type BeamStatus = 'claimed' | 'succeeded' | 'tempfailed' | 'permfailed';

interface BeamResult {
  from: string;
  task: string;
  status: BeamStatus;
  body: string;
}

/** Parsed FHIR MeasureReport per site, for every site that has answered so far. */
export type SiteReports = Map<string, MeasureReport>;

/** FHIR MeasureReport as returned by the exliquid-backend. Only `group` is relied upon. */
export interface MeasureReport {
  group: unknown[];
  [key: string]: unknown;
}

/** Thrown when the auth proxy redirects, i.e. the login session expired. */
class SessionExpired extends Error {}

@Injectable({ providedIn: 'root' })
export class SpotService {
  private readonly config: SpotConfig = environment.spot;
  private readonly baseUrl = this.config.url.replace(/\/+$/, '');

  get sites(): string[] {
    return this.config.sites;
  }

  /**
   * Sends an EXLIQUID query (base64, see buildExliquidRequest) to all sites. Emits the collected
   * MeasureReports every time a site answers and completes when all sites are
   * done. Unsubscribing cancels the request.
   */
  query(query: string): Observable<SiteReports> {
    return new Observable<SiteReports>((subscriber) => {
      const controller = new AbortController();
      const collector = new ResultCollector(
        this.config.sites.length,
        subscriber
      );
      this.run(query, collector, controller.signal).then(
        () => subscriber.complete(),
        (err) => {
          if (controller.signal.aborted) return;
          if (err instanceof SessionExpired) {
            window.location.reload();
            return;
          }
          subscriber.error(err);
        }
      );
      return () => controller.abort();
    });
  }

  private async run(
    query: string,
    collector: ResultCollector,
    signal: AbortSignal
  ): Promise<void> {
    const id = crypto.randomUUID();
    await this.fetch(`${this.baseUrl}/beam`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, sites: this.config.sites, query: query }),
      signal,
    });

    await new Promise<void>((resolve) => {
      const events = new EventSource(
        `${this.baseUrl}/beam/${id}?wait_count=${this.config.sites.length}`
      );
      const finish = () => {
        events.close();
        resolve();
      };
      events.addEventListener('new_result', (message) => {
        collector.add(JSON.parse((message as MessageEvent).data));
        if (collector.done) finish();
      });
      // Spot closes the stream once all sites answered or the wait timed out.
      events.addEventListener('error', finish);
      signal.addEventListener('abort', finish);
    });
  }

  private async fetch(url: string, init: RequestInit): Promise<Response> {
    const response = await fetch(url, { ...init, redirect: 'manual' });
    if (response.type === 'opaqueredirect') throw new SessionExpired();
    if (!response.ok) {
      throw new Error(
        `Spot returned ${response.status}: ${await response.text()}`
      );
    }
    return response;
  }
}

/** Tracks per-site status and emits the succeeded reports. */
class ResultCollector {
  private readonly statuses = new Map<string, BeamStatus>();
  private readonly reports: SiteReports = new Map();

  constructor(
    private readonly siteCount: number,
    private readonly subscriber: Subscriber<SiteReports>
  ) {}

  get done(): boolean {
    const finished = [...this.statuses.values()].filter(
      (s) => s !== 'claimed'
    ).length;
    return finished >= this.siteCount;
  }

  add(result: BeamResult): void {
    // from = "<app>.<site>.<broker>"
    const site = result.from.split('.')[1];
    if (this.statuses.get(site) === result.status) return;
    this.statuses.set(site, result.status);

    if (result.status !== 'succeeded') {
      if (result.status !== 'claimed') {
        console.warn(
          `Site ${site} answered with status ${result.status}:`,
          decodeBody(result.body)
        );
      }
      return;
    }
    const report = parseReport(result.body);
    if (report) {
      this.reports.set(site, report);
      this.subscriber.next(new Map(this.reports));
    }
  }
}

function parseReport(body: string): MeasureReport | undefined {
  // The backend wraps the MeasureReport in base64. Errors come back as plain strings.
  try {
    const report = JSON.parse(fromBase64(body));
    return Array.isArray(report?.group) ? report : undefined;
  } catch {
    console.warn('Could not parse site result', body);
    return undefined;
  }
}

/** Error bodies are sometimes base64, sometimes plain text. */
function decodeBody(body: string): string {
  try {
    return fromBase64(body);
  } catch {
    return body;
  }
}

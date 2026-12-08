#!/usr/bin/env node
/**
 * mcp-search-console
 * Server MCP (stdio) che espone Google Search Console.
 *
 * Autenticazione: un service account Google con accesso in lettura alla
 * proprietà. Percorso del file JSON in GSC_SERVICE_ACCOUNT_FILE, oppure il
 * contenuto JSON in GSC_SERVICE_ACCOUNT_JSON. Nessuna credenziale nel codice.
 *
 * Strumenti:
 *  - list_sites         proprietà a cui il service account ha accesso
 *  - search_analytics   query, pagine, paesi, dispositivi, date (clic, impressioni, CTR, posizione)
 *  - inspect_url        stato di indicizzazione di un URL (URL Inspection API)
 *  - list_sitemaps      sitemap inviate e loro stato
 *  - submit_sitemap     invio di una sitemap (scrittura: va usato con consenso esplicito)
 *
 * Autore: Gavriel La Stella, https://gavriellastella.com  ·  Licenza MIT
 */

import { readFileSync } from 'node:fs';
import { google } from 'googleapis';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const SCOPES = ['https://www.googleapis.com/auth/webmasters'];

function loadCredentials() {
  if (process.env.GSC_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.GSC_SERVICE_ACCOUNT_JSON);
  }
  const file = process.env.GSC_SERVICE_ACCOUNT_FILE;
  if (!file) {
    throw new Error('Imposta GSC_SERVICE_ACCOUNT_FILE (percorso del JSON del service account) o GSC_SERVICE_ACCOUNT_JSON.');
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

function client() {
  const credentials = loadCredentials();
  const auth = new google.auth.GoogleAuth({ credentials, scopes: SCOPES });
  return google.searchconsole({ version: 'v1', auth });
}

const defaultSite = process.env.GSC_SITE_URL || '';

function siteOf(input) {
  const s = input || defaultSite;
  if (!s) throw new Error('Nessuna proprietà indicata: passa siteUrl o imposta GSC_SITE_URL (es. sc-domain:example.com oppure https://example.com/).');
  return s;
}

function text(obj) {
  return { content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] };
}

function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

const server = new McpServer({ name: 'mcp-search-console', version: '0.1.0' });

server.tool(
  'list_sites',
  'Elenca le proprietà Search Console a cui il service account ha accesso, con il livello di permesso.',
  {},
  async () => {
    const gsc = client();
    const res = await gsc.sites.list();
    return text(res.data.siteEntry || []);
  }
);

server.tool(
  'search_analytics',
  'Dati di rendimento (clic, impressioni, CTR, posizione) per query, pagina, paese, dispositivo o data. Date in formato YYYY-MM-DD; se mancano, ultimi 28 giorni chiusi (i dati arrivano con 2-3 giorni di ritardo).',
  {
    siteUrl: z.string().optional().describe('Proprietà, es. sc-domain:example.com o https://example.com/'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    dimensions: z.array(z.enum(['query', 'page', 'country', 'device', 'date', 'searchAppearance'])).default(['query']),
    rowLimit: z.number().int().min(1).max(25000).default(100),
    startRow: z.number().int().min(0).default(0),
    type: z.enum(['web', 'image', 'video', 'news', 'discover', 'googleNews']).default('web'),
    dataState: z.enum(['final', 'all']).default('final').describe('all include gli ultimi giorni ancora provvisori'),
    filters: z.array(z.object({
      dimension: z.enum(['query', 'page', 'country', 'device', 'searchAppearance']),
      operator: z.enum(['equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex']).default('contains'),
      expression: z.string()
    })).optional().describe('Filtri, es. page contains /servizi/ oppure query includingRegex ^consulente'),
    aggregationType: z.enum(['auto', 'byPage', 'byProperty']).default('auto')
  },
  async (a) => {
    const gsc = client();
    const requestBody = {
      startDate: a.startDate || daysAgo(31),
      endDate: a.endDate || daysAgo(3),
      dimensions: a.dimensions,
      rowLimit: a.rowLimit,
      startRow: a.startRow,
      type: a.type,
      dataState: a.dataState,
      aggregationType: a.aggregationType
    };
    if (a.filters && a.filters.length) {
      requestBody.dimensionFilterGroups = [{ groupType: 'and', filters: a.filters }];
    }
    const res = await gsc.searchanalytics.query({ siteUrl: siteOf(a.siteUrl), requestBody });
    const rows = (res.data.rows || []).map((r) => {
      const o = {};
      a.dimensions.forEach((d, i) => { o[d] = r.keys[i]; });
      o.clicks = r.clicks;
      o.impressions = r.impressions;
      o.ctr = Math.round(r.ctr * 10000) / 100;
      o.position = Math.round(r.position * 10) / 10;
      return o;
    });
    return text({ period: [requestBody.startDate, requestBody.endDate], count: rows.length, rows });
  }
);

server.tool(
  'inspect_url',
  'Stato di indicizzazione di un URL della proprietà: verdetto, copertura, canonical scelto da Google, ultima scansione, mobile, dati strutturati rilevati. Limite Google: 2.000 ispezioni al giorno per proprietà.',
  {
    inspectionUrl: z.string().url(),
    siteUrl: z.string().optional(),
    languageCode: z.string().default('it-IT')
  },
  async (a) => {
    const gsc = client();
    const res = await gsc.urlInspection.index.inspect({
      requestBody: { inspectionUrl: a.inspectionUrl, siteUrl: siteOf(a.siteUrl), languageCode: a.languageCode }
    });
    const r = res.data.inspectionResult || {};
    const idx = r.indexStatusResult || {};
    return text({
      url: a.inspectionUrl,
      verdict: idx.verdict,
      coverageState: idx.coverageState,
      indexingState: idx.indexingState,
      robotsTxtState: idx.robotsTxtState,
      pageFetchState: idx.pageFetchState,
      lastCrawlTime: idx.lastCrawlTime,
      crawledAs: idx.crawledAs,
      googleCanonical: idx.googleCanonical,
      userCanonical: idx.userCanonical,
      sitemap: idx.sitemap,
      referringUrls: idx.referringUrls,
      mobileUsability: r.mobileUsabilityResult && r.mobileUsabilityResult.verdict,
      richResults: r.richResultsResult && (r.richResultsResult.detectedItems || []).map((i) => ({
        type: i.richResultType,
        items: (i.items || []).map((x) => ({ name: x.name, issues: x.issues }))
      })),
      inspectionResultLink: r.inspectionResultLink
    });
  }
);

server.tool(
  'list_sitemaps',
  'Sitemap inviate per la proprietà: percorso, ultimo invio, ultima lettura, errori, avvisi, URL contenuti.',
  { siteUrl: z.string().optional() },
  async (a) => {
    const gsc = client();
    const res = await gsc.sitemaps.list({ siteUrl: siteOf(a.siteUrl) });
    return text(res.data.sitemap || []);
  }
);

server.tool(
  'submit_sitemap',
  'Invia (o reinvia) una sitemap alla proprietà. Operazione di scrittura: chiedere conferma esplicita prima di usarla.',
  { feedpath: z.string().url(), siteUrl: z.string().optional() },
  async (a) => {
    const gsc = client();
    await gsc.sitemaps.submit({ siteUrl: siteOf(a.siteUrl), feedpath: a.feedpath });
    return text({ submitted: a.feedpath });
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);

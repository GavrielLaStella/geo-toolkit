# mcp-search-console

Server MCP (Model Context Protocol) che espone Google Search Console a Claude Desktop, Claude Code, Cowork e a qualsiasi client MCP. Serve a interrogare i dati di rendimento in linguaggio naturale ("quali query hanno perso posizione a settembre?", "le pagine del pilastro SEO sono tutte indicizzate?") senza esportare CSV.

## Strumenti

| Strumento | Cosa fa | Scrive? |
|---|---|---|
| `list_sites` | Proprietà accessibili e livello di permesso | no |
| `search_analytics` | Clic, impressioni, CTR, posizione per query, pagina, paese, dispositivo, data; filtri e paginazione | no |
| `inspect_url` | Stato di indicizzazione di un URL, canonical scelto da Google, ultima scansione, dati strutturati rilevati | no |
| `list_sitemaps` | Sitemap inviate, errori, avvisi | no |
| `submit_sitemap` | Invio di una sitemap | sì, chiede conferma |

## Autenticazione

Si usa un service account Google, mai le credenziali personali.

1. Google Cloud Console: crea un progetto, abilita **Google Search Console API**.
2. IAM e amministrazione > Service account: crea un service account, scarica la chiave JSON.
3. Search Console > Impostazioni > Utenti e autorizzazioni: aggiungi l'email del service account come utente **Completo** (serve per `inspect_url`) o **Limitato** (basta per i dati di rendimento).
4. Tieni il JSON fuori dal repository (è in `.gitignore`).

## Installazione

```bash
cd mcp-search-console
npm install
```

Configurazione in Claude Desktop (`claude_desktop_config.json`) o in `.mcp.json` di Claude Code:

```json
{
  "mcpServers": {
    "search-console": {
      "command": "node",
      "args": ["/percorso/assoluto/mcp-search-console/index.js"],
      "env": {
        "GSC_SERVICE_ACCOUNT_FILE": "/percorso/sicuro/service-account.json",
        "GSC_SITE_URL": "sc-domain:example.com"
      }
    }
  }
}
```

`GSC_SITE_URL` è la proprietà predefinita; si può passare `siteUrl` a ogni chiamata. Formati accettati: `sc-domain:example.com` (proprietà dominio) o `https://example.com/` (prefisso URL).

## Esempi di richieste

- "Le prime 50 query per impressioni negli ultimi 28 giorni, con posizione media."
- "Le pagine che contengono `/servizi/` ordinate per clic, confronto 1-30 settembre con 1-30 agosto." (due chiamate, il client fa il confronto)
- "Ispeziona `https://example.com/glossario/` e dimmi se Google ha scelto il canonical che abbiamo impostato."
- "Quali sitemap hanno avvisi?"

## Limiti

- I dati di rendimento arrivano con 2-3 giorni di ritardo; `dataState: all` mostra anche i giorni provvisori.
- `inspect_url`: 2.000 ispezioni al giorno per proprietà (quota Google).
- Massimo 25.000 righe per chiamata; oltre, usare `startRow`.

## Licenza

MIT. Autore: Gavriel La Stella, https://gavriellastella.com

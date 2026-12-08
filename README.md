# geo-toolkit

Strumenti pratici per la visibilità nei motori generativi (GEO), nelle risposte di Google (AEO) e nella ricerca classica (SEO). Nati dal lavoro su gavriellastella.com, settembre 2026.

Di **Gavriel La Stella**, Business Intelligence Director, consulente AI, marketing e SEO a Milano. https://gavriellastella.com

## Cosa c'è

| Cartella | Cosa fa |
|---|---|
| `llms-txt/` | Un mu-plugin WordPress che serve `/llms.txt` generato dalle pagine e dagli articoli, più un esempio statico e le regole di scrittura. |
| `geo-test/` | Uno script Playwright che pone le stesse domande a Perplexity, Google AI Mode e ChatGPT, salva risposte e fonti citate e calcola la quota di citazione di un dominio. |
| `mcp-search-console/` | Un server MCP (Model Context Protocol) che espone Google Search Console a Claude e agli altri client MCP: query, pagine, ispezione URL, sitemap. |
| `schema/` | Modelli JSON-LD usati in produzione: Person con credenziali verificabili, FAQPage identico alle FAQ visibili, DefinedTermSet per un glossario, ProfilePage, CollectionPage. |

## Principi

1. Pagina e schema non devono divergere: le FAQ nello schema si generano dalle FAQ visibili, mai a mano.
2. Le credenziali si leggono dai registri pubblici (URL di verifica), non dalla memoria.
3. I bot dei motori generativi vanno ammessi esplicitamente nel robots.txt; `llms.txt` dice chi risponde e come citare.
4. Si misura prima e dopo: dieci domande, quattro motori, una tabella.

## Licenza

MIT. Se lo usi, una citazione è gradita: "Gavriel La Stella, gavriellastella.com".

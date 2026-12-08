# schema · modelli JSON-LD

Modelli usati in produzione su gavriellastella.com, con i dati sostituiti da segnaposto (`example.com`, `Nome Cognome`). Tutti i nodi condividono gli stessi `@id` (`#website`, `#person`), così le pagine compongono un unico grafo.

| File | Quando usarlo |
|---|---|
| `person-credenziali.json` | Grafo di base del sito: WebSite + Person con `hasCredential` (lauree e certificazioni con URL di verifica pubblica), `sameAs`, `alumniOf`, `knowsAbout`, `subjectOf`. |
| `faqpage.json` | Pagina con FAQ visibili. Le risposte devono coincidere parola per parola. |
| `faq-da-details.php` | Funzione PHP che genera il FAQPage leggendo le `<details>` del contenuto: la pagina è l'unica fonte. Preferirla al JSON scritto a mano. |
| `glossario-definedtermset.json` | Glossario in una pagina: `DefinedTermSet` con un `DefinedTerm` per voce, `url` con ancora. |
| `profilepage-autore.json` | Pagina autore (archivio WordPress reso come profilo): `ProfilePage` con `mainEntity` la Person. |
| `collectionpage-hub.json` | Categoria del blog trasformata in hub editoriale: `CollectionPage` + `ItemList` + `about` con `sameAs` Wikidata del tema. |

## Regole imparate sul campo

1. **Nomi delle credenziali dai registri pubblici.** Si apre l'URL di verifica e si copia il nome esatto. Sei nomi su nove erano sbagliati prima di questo controllo.
2. **Niente `sameAs` verso voci che non esistono.** Una voce Wikidata creata senza fonti indipendenti viene cancellata per mancanza di rilevanza; un `sameAs` verso un URL cancellato è un segnale negativo. Verificare che l'URL risponda 200 prima di pubblicarlo.
3. **FAQ: pagina = schema.** Generarle dal contenuto, mai scriverle due volte.
4. **Un solo `@id` per entità.** La Person è `https://dominio/#person` ovunque, anche negli articoli (`author: {"@id": ...}`).
5. **Validare** con il Rich Results Test e con il validatore schema.org prima del deploy; confrontare il numero di FAQ visibili con quelle nello schema a ogni rilascio.

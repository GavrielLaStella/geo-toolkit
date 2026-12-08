# geo-test

Pone le stesse domande a Perplexity, Google AI Mode e ChatGPT, salva risposta e fonti citate, e calcola quante volte un dominio viene citato.

Serve un profilo Chrome con cui si e gia fatto login (per ChatGPT) e Playwright per Python. Si usa cosi:

```
pip install playwright && playwright install chromium
python geo_test.py --questions domande.txt --domain gavriellastella.com --profile ~/geo-profile --out risultati.json
```

`domande.txt`: una domanda per riga. Dieci domande bastano: tre informative, tre di confronto, due "a chi rivolgersi a <citta>", due con il nome del brand.

Il risultato e un JSON con, per ogni motore e domanda: testo della risposta, elenco dei domini citati, se il dominio cercato compare. In fondo, la quota di citazione per motore. Ripetere ogni mese con le stesse domande.

Nota: i selettori dei tre siti cambiano spesso; sono isolati in cima al file.

# llms.txt per WordPress

`gls-llms.php` è un mu-plugin (va in `wp-content/mu-plugins/`). Serve `/llms.txt` come `text/plain` con `X-Robots-Tag: noindex`, generato a ogni richiesta dalle pagine pubblicate (ordinate per gerarchia) e dagli ultimi articoli, con una testata configurabile. Nessuna dipendenza.

Configurazione: modificare le costanti in cima al file (nome, riga di presentazione, "chi risponde", "come citare", quante pagine e articoli elencare, slug da escludere).

`llms.example.txt` è l'esempio statico usato su gavriellastella.com: utile per capire il tono. Regole: una riga per pagina, cosa contiene e per chi, niente marketing, link assoluti, aggiornare a ogni pubblicazione.

# Auto Total Activ

Site de prezentare pentru service-ul auto **Auto Total Activ**, Strada Durău 127A, Sector 1, București.

**[Vezi site-ul live](https://auto-total-activ.vercel.app)**

[![Prima pagină Auto Total Activ](preview.jpg)](https://auto-total-activ.vercel.app)

## Ce are

- **Deschidere 3D:** mașina intră în hală, trece prin fața numelui și se dizolvă în hexagoane până rămâne roata
- **Roata pe piese:** la scroll se desface în anvelopă, frână, rulment și amortizor, cu etichete și câte o fișă tehnică
- **Raze X:** o lupă arată ce e sub caroserie și luminează în cupru piesele fiecărei lucrări
- **Martorii din bord:** ce înseamnă fiecare și ce faci imediat, cu trimitere directă în programare
- **Drepturile clientului:** comanda, devizul, factura, garanția și piesele vechi
- **Programare:** mesajul se scrie singur, gata de trimis prin SMS sau de copiat
- **Program live:** „Deschis acum / Închis”, cu sărbătorile legale
- **Pagina „Despre”:** o cheie strânge prezonul, apoi camera se retrage și se vede toată roata

Merge pe telefon, tabletă și calculator. Respectă setarea „Reduce mișcarea” și are imagine de rezervă unde nu există 3D.

## Fișiere

| Fișier | Conținut |
| --- | --- |
| `index.html`, `despre.html` | Cele două pagini |
| `assets/style.css` | Culori, fonturi, butoane, antet, subsol (comune) |
| `assets/index.*`, `assets/despre.*` | Stilul și logica fiecărei pagini |
| `assets/erou.js`, `assets/cheia.js`, `assets/scena.js` | Scenele 3D |
| `assets/masina.js`, `assets/roata.js`, `assets/cheie.js` | Modelele 3D, comprimate |
| `assets/img`, `assets/fonts` | Imagini și fontul Mona Sans |

## Cum îl modifici

Site-ul este static, fără instalare sau build. Ca să îl vezi local, pornește un server simplu în folder (de exemplu `python3 -m http.server`) și deschide adresa afișată. Orice modificare urcată pe `main` se publică automat pe Vercel.

- **Telefonul** apare în ambele pagini și în `assets/index.js`: caută `0740 231 693` și `+40740231693`.
- **Programul** este la începutul fișierului `assets/index.js` și în subsolul paginilor.

Versiunea dinainte, cu fundal bordo, este păstrată în ramura `versiunea-bordo`.

Făcut cu [Three.js](https://threejs.org), [Lenis](https://github.com/darkroomengineering/lenis) și fontul [Mona Sans](https://github.com/github/mona-sans). Modelele 3D sunt originale, create în Blender.

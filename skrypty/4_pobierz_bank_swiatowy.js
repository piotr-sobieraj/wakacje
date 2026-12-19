// KROK 4: pobiera z API Banku Światowego wskaźniki dostępne dla krajów całego świata.
// Wyjście:  raw/bank_swiatowy/<kod_wskaźnika>.json (nietknięta odpowiedź API)
// Uruchomienie:  node skrypty/4_pobierz_bank_swiatowy.js
// Skrypt można uruchamiać wiele razy: wskaźniki, które już mają plik, są pomijane.

const fs = require("fs");

const API = "https://api.worldbank.org/v2/country/all/indicator/";

// Lista wskaźników (kody z bazy World Development Indicators).
const WSKAZNIKI = [
  "VC.IHR.PSRC.P5"   // Intentional homicides (per 100,000 people) - zabójstwa na 100 tys. mieszkańców
];

async function main() {
  for (let i = 0; i < WSKAZNIKI.length; i++) {
    const kod = WSKAZNIKI[i];
    const plikRaw = "raw/bank_swiatowy/" + kod + ".json";
    if (fs.existsSync(plikRaw)) {
      console.log(kod + ": plik już jest, pomijam");
      continue;
    }

    // per_page=20000, żeby wszystkie kraje i lata zmieściły się na jednej stronie odpowiedzi
    const adres = API + kod + "?format=json&date=2015:2025&per_page=20000";
    console.log("Pobieram: " + adres);
    const odpowiedz = await fetch(adres);
    if (!odpowiedz.ok) {
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla wskaźnika " + kod);
    }
    const tekst = await odpowiedz.text();

    // Odpowiedź to tablica: [informacje o stronach, lista rekordów]. Sprawdzamy, czy rekordy są.
    const dane = JSON.parse(tekst);
    if (!dane[1]) {
      throw new Error("Brak danych w odpowiedzi dla wskaźnika " + kod);
    }
    fs.writeFileSync(plikRaw, tekst);
    console.log(kod + ": zapisano, liczba rekordów: " + dane[1].length);
  }
  console.log("Koniec.");
}

main();

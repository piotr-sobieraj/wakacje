// KROK 2: pobiera dobowe dane pogodowe z lat 2015-2024 z Open-Meteo Historical Weather API.
// Wejście:  miejsca.csv (współrzędne miast z kroku 1)
// Wyjście:  raw/pogoda/<id>.json (nietknięta odpowiedź API, jeden plik na miasto)
// Uruchomienie:  node skrypty/2_pobierz_pogode.js
// Skrypt można uruchamiać wiele razy: miasta, które już mają plik, są pomijane.

const fs = require("fs");

const ADRES_API = "https://archive-api.open-meteo.com/v1/archive";
const DATA_OD = "2015-01-01";
const DATA_DO = "2024-12-31";
const ZMIENNE = "temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum";
const PRZERWA_MS = 8000; // przerwa między zapytaniami, żeby nie przekroczyć limitu darmowego API

function czekaj(ms) {
  return new Promise(function (gotowe) { setTimeout(gotowe, ms); });
}

async function main() {
  // 1. Wczytaj miejsca.csv i podziel na wiersze.
  const wiersze = fs.readFileSync("miejsca.csv", "utf8").trim().split("\n");

  // 2. Dla każdego miasta (wiersz 0 to nagłówek) pobierz dane.
  for (let i = 1; i < wiersze.length; i++) {
    const pola = wiersze[i].split(",");
    const id = pola[0];
    const lat = pola[6];
    const lon = pola[7];
    const plikRaw = "raw/pogoda/" + id + ".json";

    if (fs.existsSync(plikRaw)) {
      console.log(id + ": plik już jest, pomijam");
      continue;
    }

    // 3. Zbuduj adres zapytania. timezone=auto oznacza doby liczone w czasie lokalnym miasta.
    const adres = ADRES_API + "?latitude=" + lat + "&longitude=" + lon +
      "&start_date=" + DATA_OD + "&end_date=" + DATA_DO +
      "&daily=" + ZMIENNE + "&timezone=auto";
    console.log(id + ": pobieram " + adres);

    const odpowiedz = await fetch(adres);
    if (!odpowiedz.ok) {
      // np. 429 = za dużo zapytań; wtedy trzeba odczekać i uruchomić skrypt ponownie
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla miasta " + id);
    }
    const tekst = await odpowiedz.text();

    // 4. Zapisz nietkniętą odpowiedź.
    fs.writeFileSync(plikRaw, tekst);
    console.log(id + ": zapisano, liczba dni: " + JSON.parse(tekst).daily.time.length);

    await czekaj(PRZERWA_MS);
  }
  console.log("Koniec.");
}

main();

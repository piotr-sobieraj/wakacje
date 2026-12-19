// KROK 5: pobiera z OpenStreetMap (Overpass API) parki rozrywki i aquaparki w promieniu 50 km od centrum miasta.
// Wejście:  miejsca.csv
// Wyjście:  raw/parki/<id>.json (nietknięta odpowiedź Overpass API, jeden plik na miasto)
// Uruchomienie:  node skrypty/5_pobierz_parki.js
// Skrypt można uruchamiać wiele razy: miasta, które już mają plik, są pomijane.

const fs = require("fs");

const ADRES_API = "https://overpass-api.de/api/interpreter";
const PROMIEN_M = 50000;   // 50 km
const PRZERWA_MS = 15000;  // przerwa między zapytaniami (serwer jest darmowy i współdzielony; przy krótszej odrzuca co drugie zapytanie)
// Serwer Overpass odrzuca zapytania bez nagłówka User-Agent, dlatego się przedstawiamy.
const USER_AGENT = "doradca-podrozy-projekt-studencki/1.0 (UL, Metody wizualizacji danych)";

function czekaj(ms) {
  return new Promise(function (gotowe) { setTimeout(gotowe, ms); });
}

async function main() {
  const wiersze = fs.readFileSync("miejsca.csv", "utf8").trim().split("\n");

  for (let i = 1; i < wiersze.length; i++) {
    const pola = wiersze[i].split(",");
    const id = pola[0];
    const lat = pola[6];
    const lon = pola[7];
    const plikRaw = "raw/parki/" + id + ".json";

    if (fs.existsSync(plikRaw)) {
      console.log(id + ": plik już jest, pomijam");
      continue;
    }

    // 1. Zapytanie w języku Overpass QL:
    //    - tourism=theme_park to park rozrywki, leisure=water_park to aquapark,
    //    - nwr = szukaj wśród punktów, linii i relacji,
    //    - around:PROMIEN,lat,lon = w zadanym promieniu od punktu,
    //    - out tags center = zwróć tylko opis (tagi) i środek obiektu, bez całej geometrii.
    const zapytanie = "[out:json][timeout:60];(" +
      'nwr["tourism"="theme_park"](around:' + PROMIEN_M + "," + lat + "," + lon + ");" +
      'nwr["leisure"="water_park"](around:' + PROMIEN_M + "," + lat + "," + lon + ");" +
      ");out tags center;";

    // 2. Wyślij zapytanie metodą POST.
    console.log(id + ": pytam Overpass API");
    const odpowiedz = await fetch(ADRES_API, {
      method: "POST",
      headers: { "User-Agent": USER_AGENT, "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(zapytanie)
    });
    if (!odpowiedz.ok) {
      // 429 lub 504 = serwer zajęty; wtedy trzeba odczekać i uruchomić skrypt ponownie
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla miasta " + id);
    }
    const tekst = await odpowiedz.text();

    // 3. Sprawdź, czy to poprawny JSON z listą obiektów, i zapisz nietkniętą odpowiedź.
    const dane = JSON.parse(tekst);
    fs.writeFileSync(plikRaw, tekst);
    console.log(id + ": zapisano, liczba obiektów: " + dane.elements.length);

    await czekaj(PRZERWA_MS);
  }
  console.log("Koniec.");
}

main();

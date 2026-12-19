// KROK 1: pobiera współrzędne miast i punktu startu podróży z Open-Meteo Geocoding API.
// Wejście:  miasta.json (lista miast wpisana ręcznie)
// Wyjście:  raw/geokodowanie/<id>.json (nietknięta odpowiedź API)
//           miejsca.csv (lista miast ze współrzędnymi)
//           start.json (punkt startu podróży: Warszawa)
// Uruchomienie (z głównego folderu projektu):  node skrypty/1_pobierz_wspolrzedne.js

const fs = require("fs");

const ADRES_API = "https://geocoding-api.open-meteo.com/v1/search";

// Punkt startu podróży. Persony wyjeżdżają z Polski, jako punkt startu przyjmujemy Warszawę.
const START = { id: "start_warszawa", nazwa: "Warszawa", szukaj: "Warsaw", kod_iso: "PL" };

// Szuka miejscowości w API i zwraca pierwszy wynik leżący we właściwym kraju.
// Odpowiedź API zapisuje w raw/geokodowanie/ (albo czyta ją stamtąd, jeśli już jest).
async function znajdzMiejsce(id, szukaj, kodIso) {
  const plikRaw = "raw/geokodowanie/" + id + ".json";

  // 1. Pobierz odpowiedź API albo weź ją z dysku.
  let tekst;
  if (fs.existsSync(plikRaw)) {
    tekst = fs.readFileSync(plikRaw, "utf8");
  } else {
    const adres = ADRES_API + "?name=" + encodeURIComponent(szukaj) + "&count=10&language=en&format=json";
    console.log("Pobieram: " + adres);
    const odpowiedz = await fetch(adres);
    if (!odpowiedz.ok) {
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla " + id);
    }
    tekst = await odpowiedz.text();
    fs.writeFileSync(plikRaw, tekst);
  }

  // 2. Z listy wyników wybierz pierwszy, który leży we właściwym kraju.
  const dane = JSON.parse(tekst);
  if (dane.results) {
    for (let j = 0; j < dane.results.length; j++) {
      if (dane.results[j].country_code === kodIso) {
        return dane.results[j];
      }
    }
  }
  throw new Error("Nie znaleziono miejsca " + szukaj + " w kraju " + kodIso);
}

async function main() {
  // 1. Wczytaj listę miast.
  const miasta = JSON.parse(fs.readFileSync("miasta.json", "utf8"));

  // 2. Dla każdego miasta znajdź współrzędne i dopisz wiersz do CSV.
  //    Miasta spoza badania Komisji Europejskiej mają kod_badania = null, w CSV to puste pole.
  let csv = "id,nazwa,kraj,kod_iso,kod_eurostat,kod_badania,lat,lon,geonames_id,nazwa_w_zrodle\n";
  for (let i = 0; i < miasta.length; i++) {
    const miasto = miasta[i];
    const wynik = await znajdzMiejsce(miasto.id, miasto.szukaj, miasto.kod_iso);
    csv += miasto.id + "," + miasto.nazwa + "," + miasto.kraj + "," + miasto.kod_iso + "," +
      miasto.kod_eurostat + "," + (miasto.kod_badania === null ? "" : miasto.kod_badania) + "," + wynik.latitude + "," + wynik.longitude + "," +
      wynik.id + "," + wynik.name + "\n";
    console.log(miasto.nazwa + " -> " + wynik.name + " (" + wynik.country_code + ") " + wynik.latitude + ", " + wynik.longitude);
  }
  fs.writeFileSync("miejsca.csv", csv);
  console.log("Zapisano miejsca.csv, liczba miast: " + miasta.length);

  // 3. Punkt startu podróży.
  const wynikStartu = await znajdzMiejsce(START.id, START.szukaj, START.kod_iso);
  const start = {
    nazwa: START.nazwa,
    kod_iso: START.kod_iso,
    lat: wynikStartu.latitude,
    lon: wynikStartu.longitude,
    geonames_id: wynikStartu.id
  };
  fs.writeFileSync("start.json", JSON.stringify(start, null, 1));
  console.log("Zapisano start.json: " + start.nazwa + " " + start.lat + ", " + start.lon);
}

main();

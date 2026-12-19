// KROK 3: pobiera dane z Eurostatu (ceny, przestępczość) oraz plik badania Komisji Europejskiej.
// Wyjście:  raw/eurostat/<kod_zbioru>.json (nietknięte odpowiedzi API Eurostatu)
//           raw/dgregio/quality_of_life_european_cities_2023_aggregated_data.xlsx
// Uruchomienie:  node skrypty/3_pobierz_eurostat.js

const fs = require("fs");

const API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";

// Lista zapytań. Każde zapytanie to kod zbioru i filtry (żeby nie ściągać całego zbioru).
const ZAPYTANIA = [
  // Indeks poziomu cen konsumpcyjnych, UE27 = 100
  { plik: "tec00120.json", adres: API + "tec00120?format=JSON&lang=en&sinceTimePeriod=2015" },
  // Indeks poziomu cen w kategorii "Restauracje i hotele", UE27 = 100
  { plik: "prc_ppp_ind.json", adres: API + "prc_ppp_ind?format=JSON&lang=en&na_item=PLI_EU27_2020&ppp_cat=A0111&sinceTimePeriod=2015" },
  // Przestępstwa zarejestrowane przez policję na 100 tys. mieszkańców: zabójstwa, rozboje, kradzieże
  { plik: "crim_off_cat.json", adres: API + "crim_off_cat?format=JSON&lang=en&unit=P_HTHAB&iccs=ICCS0101&iccs=ICCS0401&iccs=ICCS0502&sinceTimePeriod=2015" },
  // Odsetek ludności zgłaszającej przestępczość, przemoc lub wandalizm w okolicy
  { plik: "ilc_mddw03.json", adres: API + "ilc_mddw03?format=JSON&lang=en&hhcomp=TOTAL&rskpovth=TOTAL&sinceTimePeriod=2015" }
];

const BADANIE_ADRES = "https://ec.europa.eu/regional_policy/sources/reports/qol2023/quality_of_life_european_cities_2023_aggregated_data.xlsx";
const BADANIE_PLIK = "raw/dgregio/quality_of_life_european_cities_2023_aggregated_data.xlsx";

async function main() {
  // 1. Zbiory Eurostatu (JSON).
  for (let i = 0; i < ZAPYTANIA.length; i++) {
    const z = ZAPYTANIA[i];
    console.log("Pobieram: " + z.adres);
    const odpowiedz = await fetch(z.adres);
    if (!odpowiedz.ok) {
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla " + z.plik);
    }
    const tekst = await odpowiedz.text();
    fs.writeFileSync("raw/eurostat/" + z.plik, tekst);
    console.log("  zapisano raw/eurostat/" + z.plik + " (" + tekst.length + " znaków)");
  }

  // 2. Plik Excel z wynikami badania jakości życia w miastach (plik binarny, więc arrayBuffer).
  if (fs.existsSync(BADANIE_PLIK)) {
    console.log("Plik badania już jest, pomijam.");
  } else {
    console.log("Pobieram: " + BADANIE_ADRES);
    const odpowiedz = await fetch(BADANIE_ADRES);
    if (!odpowiedz.ok) {
      throw new Error("Błąd HTTP " + odpowiedz.status + " dla pliku badania");
    }
    const bajty = Buffer.from(await odpowiedz.arrayBuffer());
    fs.writeFileSync(BADANIE_PLIK, bajty);
    console.log("  zapisano " + BADANIE_PLIK + " (" + bajty.length + " bajtów)");
  }
  console.log("Koniec.");
}

main();

// KROK 6: z surowych plików (raw/) buduje jeden plik data.json dla aplikacji
// oraz plik data_podglad.md z tabelami do szybkiego obejrzenia danych.
// Skrypt niczego nie pobiera z sieci i niczego nie zgaduje: brak danych zapisuje jako null.
// Uruchomienie:  node skrypty/6_zbuduj_dane.js

const fs = require("fs");

const ROK_OD = 2015;
const ROK_DO = 2024;
const LICZBA_LAT = ROK_DO - ROK_OD + 1;
const PROG_DNIA_DESZCZOWEGO = 1.0; // mm opadu na dobę

// Założenia do szacowania czasu lotu (przybliżenie przyjęte przez zespół, opis w ZRODLA.md):
const PROMIEN_ZIEMI_KM = 6371;
const PREDKOSC_LOTU_KM_H = 800;   // średnia prędkość samolotu pasażerskiego w locie
const NARZUT_LOTU_H = 0.5;        // start, wznoszenie, podejście i lądowanie

// ---------- funkcje pomocnicze ----------

// Zaokrągla do 1 miejsca po przecinku. Dla null zwraca null.
function zaokraglij(x) {
  if (x === null) {
    return null;
  }
  return Math.round(x * 10) / 10;
}

// Zamienia stopnie na radiany.
function naRadiany(stopnie) {
  return stopnie * Math.PI / 180;
}

// Odległość w linii prostej po powierzchni Ziemi między dwoma punktami (wzór haversine), w km.
function odlegloscKm(lat1, lon1, lat2, lon2) {
  const dLat = naRadiany(lat2 - lat1);
  const dLon = naRadiany(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(naRadiany(lat1)) * Math.cos(naRadiany(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const kat = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return PROMIEN_ZIEMI_KM * kat;
}

// Tworzy tablicę [12 miesięcy][LICZBA_LAT] wypełnioną zerami.
function pustaTablica() {
  const t = [];
  for (let m = 0; m < 12; m++) {
    t.push([]);
    for (let r = 0; r < LICZBA_LAT; r++) {
      t[m].push(0);
    }
  }
  return t;
}

// Liczy klimat miasta: 12 miesięcy, każdy jako średnia z lat 2015-2024.
function policzKlimat(pogoda) {
  const dni = pogoda.daily.time;
  const tSr = pogoda.daily.temperature_2m_mean;
  const tMax = pogoda.daily.temperature_2m_max;
  const tMin = pogoda.daily.temperature_2m_min;
  const opad = pogoda.daily.precipitation_sum;

  // 1. Sumy i liczniki dla każdego (miesiąc, rok).
  const sumaSr = pustaTablica(), ileSr = pustaTablica();
  const sumaMax = pustaTablica(), ileMax = pustaTablica();
  const sumaMin = pustaTablica(), ileMin = pustaTablica();
  const sumaOpad = pustaTablica(), ileOpad = pustaTablica();
  const dniDeszcz = pustaTablica();

  for (let i = 0; i < dni.length; i++) {
    const r = Number(dni[i].substring(0, 4)) - ROK_OD; // 0..9
    const m = Number(dni[i].substring(5, 7)) - 1;      // 0..11
    if (tSr[i] !== null) { sumaSr[m][r] += tSr[i]; ileSr[m][r] += 1; }
    if (tMax[i] !== null) { sumaMax[m][r] += tMax[i]; ileMax[m][r] += 1; }
    if (tMin[i] !== null) { sumaMin[m][r] += tMin[i]; ileMin[m][r] += 1; }
    if (opad[i] !== null) {
      sumaOpad[m][r] += opad[i];
      ileOpad[m][r] += 1;
      if (opad[i] >= PROG_DNIA_DESZCZOWEGO) { dniDeszcz[m][r] += 1; }
    }
  }

  // 2. Dla każdego miesiąca: średnia z wartości rocznych.
  const miesiace = [];
  for (let m = 0; m < 12; m++) {
    let sSr = 0, nSr = 0, sMax = 0, nMax = 0, sMin = 0, nMin = 0, sOpad = 0, sDni = 0, nOpad = 0;
    for (let r = 0; r < LICZBA_LAT; r++) {
      if (ileSr[m][r] > 0) { sSr += sumaSr[m][r] / ileSr[m][r]; nSr += 1; }
      if (ileMax[m][r] > 0) { sMax += sumaMax[m][r] / ileMax[m][r]; nMax += 1; }
      if (ileMin[m][r] > 0) { sMin += sumaMin[m][r] / ileMin[m][r]; nMin += 1; }
      if (ileOpad[m][r] > 0) { sOpad += sumaOpad[m][r]; sDni += dniDeszcz[m][r]; nOpad += 1; }
    }
    miesiace.push({
      miesiac: m + 1,
      temp_sr: nSr > 0 ? zaokraglij(sSr / nSr) : null,
      temp_max: nMax > 0 ? zaokraglij(sMax / nMax) : null,
      temp_min: nMin > 0 ? zaokraglij(sMin / nMin) : null,
      opad_suma: nOpad > 0 ? zaokraglij(sOpad / nOpad) : null,
      dni_deszcz: nOpad > 0 ? zaokraglij(sDni / nOpad) : null
    });
  }
  return miesiace;
}

// Odczytuje jedną wartość ze zbioru Eurostatu (format JSON-stat).
// "wybor" to np. { geo: "ES", time: "2024", iccs: "ICCS0101" }.
// Wymiary, które mają tylko jedną kategorię, nie muszą być podane.
function wartoscEurostat(zbior, wybor) {
  let indeks = 0;
  for (let d = 0; d < zbior.id.length; d++) {
    const nazwaWymiaru = zbior.id[d];
    const rozmiar = zbior.size[d];
    let pozycja = 0;
    if (rozmiar > 1) {
      pozycja = zbior.dimension[nazwaWymiaru].category.index[wybor[nazwaWymiaru]];
      if (pozycja === undefined) {
        return null; // takiego kraju / roku / kategorii nie ma w zbiorze
      }
    }
    indeks = indeks * rozmiar + pozycja;
  }
  const wartosc = zbior.value[indeks];
  if (wartosc === undefined || wartosc === null) {
    return null;
  }
  return wartosc;
}

// Szuka najnowszego roku, dla którego dany kraj ma wartość. Zwraca { wartosc, rok } albo null-e.
function najnowszaWartosc(zbior, wybor) {
  const lata = Object.keys(zbior.dimension.time.category.index).sort();
  for (let i = lata.length - 1; i >= 0; i--) {
    wybor.time = lata[i];
    const w = wartoscEurostat(zbior, wybor);
    if (w !== null) {
      return { wartosc: w, rok: Number(lata[i]) };
    }
  }
  return { wartosc: null, rok: null };
}

// Szuka w danych Banku Światowego najnowszej wartości dla kraju (kod ISO, np. "TH").
// "rekordy" to lista z odpowiedzi API; każdy rekord ma pola country.id, date i value.
function najnowszaBankSwiatowy(rekordy, kodIso) {
  let wartosc = null;
  let rok = null;
  if (rekordy === null) {
    return { wartosc: null, rok: null }; // pliku jeszcze nie pobrano
  }
  for (let i = 0; i < rekordy.length; i++) {
    const r = rekordy[i];
    if (r.country.id === kodIso && r.value !== null) {
      if (rok === null || Number(r.date) > rok) {
        wartosc = r.value;
        rok = Number(r.date);
      }
    }
  }
  return { wartosc: wartosc, rok: rok };
}

// ---------- główna część ----------

function main() {
  // 1. Wczytaj surowe pliki.
  const wierszeMiejsc = fs.readFileSync("miejsca.csv", "utf8").trim().split("\n");
  const ceny = JSON.parse(fs.readFileSync("raw/eurostat/tec00120.json", "utf8"));
  const cenyRestHot = JSON.parse(fs.readFileSync("raw/eurostat/prc_ppp_ind.json", "utf8"));
  const przestepstwa = JSON.parse(fs.readFileSync("raw/eurostat/crim_off_cat.json", "utf8"));
  const okolica = JSON.parse(fs.readFileSync("raw/eurostat/ilc_mddw03.json", "utf8"));
  const start = JSON.parse(fs.readFileSync("start.json", "utf8")); // punkt startu podróży (Warszawa)

  // Bank Światowy: plik może jeszcze nie istnieć (wtedy wskaźnik będzie miał null).
  let zabojstwaSwiat = null;
  const plikZabojstwSwiat = "raw/bank_swiatowy/VC.IHR.PSRC.P5.json";
  if (fs.existsSync(plikZabojstwSwiat)) {
    zabojstwaSwiat = JSON.parse(fs.readFileSync(plikZabojstwSwiat, "utf8"))[1];
  }

  // 2. Wczytaj arkusz badania (TSV) jako tablicę wierszy, każdy wiersz to tablica pól.
  const badanie = [];
  const linieBadania = fs.readFileSync("raw/dgregio/arkusz_dane.tsv", "utf8").split("\n");
  for (let i = 0; i < linieBadania.length; i++) {
    badanie.push(linieBadania[i].split("\t"));
  }
  const naglowekMiast = badanie[1]; // drugi wiersz arkusza: "101 Graz", "102 Wien", ...

  // 3. Znajdź w arkuszu wiersze z potrzebnymi odpowiedziami.
  let wierszBezpNoc = -1;   // "czuję się bezpiecznie nocą w mieście": zgadzam się (Top2)
  let wierszKradziez = -1;  // "w ostatnich 12 mies. skradziono mi pieniądze lub mienie": Tak
  let wierszNapasc = -1;    // "w ostatnich 12 mies. zostałem napadnięty lub okradziony na ulicy": Tak
  for (let i = 0; i < badanie.length; i++) {
    const pytanie = badanie[i][0];
    if (pytanie.startsWith("TB_Q2_3 ")) {
      // odpowiedź "1 Top2" jest w jednym z kolejnych wierszy
      for (let j = i; j < i + 4; j++) {
        if (badanie[j][1] === "1 Top2") { wierszBezpNoc = j; }
      }
    }
    if (pytanie.startsWith("Q8 ") && badanie[i][1] === "1 Yes") { wierszKradziez = i; }
    if (pytanie.startsWith("Q9 ") && badanie[i][1] === "1 Yes") { wierszNapasc = i; }
  }
  if (wierszBezpNoc === -1 || wierszKradziez === -1 || wierszNapasc === -1) {
    throw new Error("Nie znaleziono pytań Q2_3, Q8 lub Q9 w arkuszu badania");
  }

  // 4. Zbuduj rekord dla każdego miasta.
  const miasta = [];
  for (let i = 1; i < wierszeMiejsc.length; i++) {
    const pola = wierszeMiejsc[i].split(",");
    const id = pola[0];
    const kodEurostat = pola[4];
    const kodIso = pola[3];
    const kodBadania = pola[5]; // puste dla miast spoza badania Komisji Europejskiej

    // 4a. Klimat z pliku pogody.
    const pogoda = JSON.parse(fs.readFileSync("raw/pogoda/" + id + ".json", "utf8"));
    const miesiace = policzKlimat(pogoda);

    // 4b. Ceny i przestępczość: najnowszy dostępny rok dla kraju.
    const c1 = najnowszaWartosc(ceny, { geo: kodEurostat });
    const c2 = najnowszaWartosc(cenyRestHot, { geo: kodEurostat });
    const zab = najnowszaWartosc(przestepstwa, { geo: kodEurostat, iccs: "ICCS0101" });
    const roz = najnowszaWartosc(przestepstwa, { geo: kodEurostat, iccs: "ICCS0401" });
    const kra = najnowszaWartosc(przestepstwa, { geo: kodEurostat, iccs: "ICCS0502" });
    const oko = najnowszaWartosc(okolica, { geo: kodEurostat });

    // 4c. Badanie: znajdź kolumnę miasta po numerze, np. "2603 Málaga".
    let kolumna = -1;
    if (kodBadania !== "") {
      for (let k = 4; k < naglowekMiast.length; k++) {
        if (naglowekMiast[k].startsWith(kodBadania + " ")) { kolumna = k; }
      }
    }
    let bezpNoc = null, kradziezAnkieta = null, napascAnkieta = null, rokAnkiety = null;
    if (kolumna !== -1) {
      rokAnkiety = 2023;
      bezpNoc = zaokraglij(Number(badanie[wierszBezpNoc][kolumna]) * 100);
      kradziezAnkieta = zaokraglij(Number(badanie[wierszKradziez][kolumna]) * 100);
      napascAnkieta = zaokraglij(Number(badanie[wierszNapasc][kolumna]) * 100);
    }

    // 4e. Parki rozrywki z OpenStreetMap (jeśli pliku nie ma, zostaje brak danych).
    let parkiRozrywki = null, aquaparki = null, parkiZnane = null, parkiZnaneNazwy = null;
    const plikParkow = "raw/parki/" + id + ".json";
    if (fs.existsSync(plikParkow)) {
      const obiekty = JSON.parse(fs.readFileSync(plikParkow, "utf8")).elements;
      parkiRozrywki = 0;
      aquaparki = 0;
      parkiZnane = 0;
      parkiZnaneNazwy = [];
      for (let k = 0; k < obiekty.length; k++) {
        const tagi = obiekty[k].tags;
        if (tagi.leisure === "water_park") { aquaparki += 1; }
        if (tagi.tourism === "theme_park") {
          parkiRozrywki += 1;
          // park "znany" = taki, który ma w OSM odnośnik do Wikidanych lub Wikipedii
          if (tagi.wikidata !== undefined || tagi.wikipedia !== undefined) {
            parkiZnane += 1;
            if (tagi.name !== undefined) { parkiZnaneNazwy.push(tagi.name); }
          }
        }
      }
    }

    // 4f. Zabójstwa według Banku Światowego (wskaźnik dostępny także dla krajów spoza Europy).
    const zabSwiat = najnowszaBankSwiatowy(zabojstwaSwiat, kodIso);

    // 4d. Odległość od punktu startu i szacowany czas lotu bezpośredniego.
    const odleglosc = odlegloscKm(start.lat, start.lon, Number(pola[6]), Number(pola[7]));
    const czasLotu = odleglosc / PREDKOSC_LOTU_KM_H + NARZUT_LOTU_H;

    miasta.push({
      id: id,
      nazwa: pola[1],
      kraj: pola[2],
      kod_iso: kodIso,
      kod_eurostat: kodEurostat,
      lat: Number(pola[6]),
      lon: Number(pola[7]),
      odleglosc_km: Math.round(odleglosc),
      czas_lotu_h: zaokraglij(czasLotu),
      ceny_ogol: zaokraglij(c1.wartosc), ceny_ogol_rok: c1.rok,
      ceny_rest_hot: zaokraglij(c2.wartosc), ceny_rest_hot_rok: c2.rok,
      bezp_noc: bezpNoc,
      bezp_kradziez_ankieta: kradziezAnkieta,
      bezp_napasc_ankieta: napascAnkieta,
      bezp_ankieta_rok: rokAnkiety,
      bezp_zabojstwa: zab.wartosc === null ? null : Math.round(zab.wartosc * 100) / 100, bezp_zabojstwa_rok: zab.rok,
      bezp_rozboje: zaokraglij(roz.wartosc), bezp_rozboje_rok: roz.rok,
      bezp_kradzieze: zaokraglij(kra.wartosc), bezp_kradzieze_rok: kra.rok,
      bezp_okolica: zaokraglij(oko.wartosc), bezp_okolica_rok: oko.rok,
      swiat_zabojstwa: zabSwiat.wartosc === null ? null : Math.round(zabSwiat.wartosc * 100) / 100, swiat_zabojstwa_rok: zabSwiat.rok,
      parki_rozrywki: parkiRozrywki,
      aquaparki: aquaparki,
      parki_znane: parkiZnane,
      parki_znane_nazwy: parkiZnaneNazwy,
      miesiace: miesiace
    });
  }

  // 5. Opis pól (przyda się w aplikacji do podpisów i jednostek).
  const pola = {
    temp_sr: { opis: "Średnia temperatura powietrza", jednostka: "°C", poziom: "miasto, miesiąc", zrodlo: "Z1" },
    temp_max: { opis: "Średnia temperatura maksymalna w dzień", jednostka: "°C", poziom: "miasto, miesiąc", zrodlo: "Z1" },
    temp_min: { opis: "Średnia temperatura minimalna w nocy", jednostka: "°C", poziom: "miasto, miesiąc", zrodlo: "Z1" },
    opad_suma: { opis: "Suma opadów w miesiącu", jednostka: "mm", poziom: "miasto, miesiąc", zrodlo: "Z1" },
    dni_deszcz: { opis: "Liczba dni z opadem co najmniej 1 mm", jednostka: "dni", poziom: "miasto, miesiąc", zrodlo: "Z1" },
    odleglosc_km: { opis: "Odległość w linii prostej od punktu startu (Warszawa)", jednostka: "km", poziom: "miasto", zrodlo: "obliczenie ze współrzędnych (Z2)" },
    czas_lotu_h: { opis: "Szacowany czas lotu bezpośredniego z punktu startu (Warszawa)", jednostka: "h", poziom: "miasto", zrodlo: "obliczenie: odleglosc_km / 800 + 0,5" },
    ceny_ogol: { opis: "Indeks poziomu cen konsumpcyjnych", jednostka: "UE27 = 100", poziom: "kraj, rok", zrodlo: "Z3" },
    ceny_rest_hot: { opis: "Indeks poziomu cen: restauracje i hotele", jednostka: "UE27 = 100", poziom: "kraj, rok", zrodlo: "Z4" },
    bezp_noc: { opis: "Mieszkańcy, którzy czują się bezpiecznie, idąc samotnie nocą po mieście", jednostka: "%", poziom: "miasto, 2023", zrodlo: "Z7" },
    bezp_kradziez_ankieta: { opis: "Mieszkańcy, którym w ostatnich 12 miesiącach skradziono pieniądze lub mienie w mieście", jednostka: "%", poziom: "miasto, 2023", zrodlo: "Z7" },
    bezp_napasc_ankieta: { opis: "Mieszkańcy, którzy w ostatnich 12 miesiącach zostali napadnięci lub obrabowani w mieście", jednostka: "%", poziom: "miasto, 2023", zrodlo: "Z7" },
    bezp_zabojstwa: { opis: "Zabójstwa zarejestrowane przez policję", jednostka: "na 100 tys. mieszkańców", poziom: "kraj, rok", zrodlo: "Z5" },
    bezp_rozboje: { opis: "Rozboje zarejestrowane przez policję", jednostka: "na 100 tys. mieszkańców", poziom: "kraj, rok", zrodlo: "Z5" },
    bezp_kradzieze: { opis: "Kradzieże zarejestrowane przez policję", jednostka: "na 100 tys. mieszkańców", poziom: "kraj, rok", zrodlo: "Z5" },
    bezp_okolica: { opis: "Ludność zgłaszająca przestępczość, przemoc lub wandalizm w okolicy", jednostka: "%", poziom: "kraj, rok", zrodlo: "Z6" },
    swiat_zabojstwa: { opis: "Zabójstwa według Banku Światowego (wskaźnik dla krajów całego świata)", jednostka: "na 100 tys. mieszkańców", poziom: "kraj, rok", zrodlo: "Z10" },
    parki_rozrywki: { opis: "Parki rozrywki w promieniu 50 km od centrum", jednostka: "liczba obiektów", poziom: "miasto", zrodlo: "Z11" },
    aquaparki: { opis: "Aquaparki w promieniu 50 km od centrum", jednostka: "liczba obiektów", poziom: "miasto", zrodlo: "Z11" },
    parki_znane: { opis: "Parki rozrywki w promieniu 50 km, które mają odnośnik do Wikidanych lub Wikipedii", jednostka: "liczba obiektów", poziom: "miasto", zrodlo: "Z11" }
  };

  // 6. Zapisz data.json.
  const wynik = {
    meta: {
      opis: "Dane do projektu 'Gdzie pojechać na wakacje? Interaktywny doradca podróży'",
      okres_klimatu: ROK_OD + "-" + ROK_DO,
      braki_danych: "null oznacza brak danych w źródle (to nie jest zero)",
      zrodla: "opis w plikach data.md i ZRODLA.md",
      start: start,
      zalozenia_czasu_lotu: { predkosc_km_h: PREDKOSC_LOTU_KM_H, narzut_h: NARZUT_LOTU_H, promien_ziemi_km: PROMIEN_ZIEMI_KM },
      pola: pola
    },
    miasta: miasta
  };
  fs.writeFileSync("data.json", JSON.stringify(wynik, null, 1));
  console.log("Zapisano data.json, liczba miast: " + miasta.length);

  // 7. Zapisz podgląd w Markdown (tabele do obejrzenia danych bez aplikacji).
  const NAZWY_MIES = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
  let md = "# Podgląd danych\n\n";
  md += "Plik wygenerowany automatycznie przez `skrypty/6_zbuduj_dane.js` z pliku `data.json`. Nie edytować ręcznie.\n";
  md += "Puste pole oznacza brak danych w źródle. Liczba w nawiasie to rok danych.\n\n";

  md += "## Ceny i bezpieczeństwo\n\n";
  md += "| Miasto | Kraj | Odległość od Warszawy km | Szac. czas lotu h | Ceny ogółem (UE=100) | Restauracje i hotele (UE=100) | Bezpiecznie nocą % | Kradzież, ankieta % | Napaść, ankieta % | Zabójstwa /100 tys. | Rozboje /100 tys. | Kradzieże /100 tys. | Przestępczość w okolicy % |\n";
  md += "|---|---|---|---|---|---|---|---|---|---|---|---|---|\n";
  function pole(wartosc, rok) {
    if (wartosc === null) { return ""; }
    if (rok === undefined) { return String(wartosc); }
    return wartosc + " (" + rok + ")";
  }
  for (let i = 0; i < miasta.length; i++) {
    const m = miasta[i];
    md += "| " + m.nazwa + " | " + m.kraj + " | " + pole(m.odleglosc_km) + " | " + pole(m.czas_lotu_h) + " | " + pole(m.ceny_ogol, m.ceny_ogol_rok) + " | " + pole(m.ceny_rest_hot, m.ceny_rest_hot_rok) +
      " | " + pole(m.bezp_noc) + " | " + pole(m.bezp_kradziez_ankieta) + " | " + pole(m.bezp_napasc_ankieta) +
      " | " + pole(m.bezp_zabojstwa, m.bezp_zabojstwa_rok) + " | " + pole(m.bezp_rozboje, m.bezp_rozboje_rok) +
      " | " + pole(m.bezp_kradzieze, m.bezp_kradzieze_rok) + " | " + pole(m.bezp_okolica, m.bezp_okolica_rok) + " |\n";
  }

  md += "\n## Parki rozrywki i zabójstwa według Banku Światowego\n\n";
  md += "| Miasto | Kraj | Parki rozrywki (50 km) | w tym znane | Aquaparki (50 km) | Nazwy znanych parków | Zabójstwa /100 tys. (Bank Światowy) |\n";
  md += "|---|---|---|---|---|---|---|\n";
  for (let i = 0; i < miasta.length; i++) {
    const m = miasta[i];
    md += "| " + m.nazwa + " | " + m.kraj + " | " + pole(m.parki_rozrywki) + " | " + pole(m.parki_znane) + " | " + pole(m.aquaparki) +
      " | " + (m.parki_znane_nazwy === null ? "" : m.parki_znane_nazwy.join("; ")) + " | " + pole(m.swiat_zabojstwa, m.swiat_zabojstwa_rok) + " |\n";
  }

  const tabeleMiesieczne = [
    { pole: "temp_sr", tytul: "Średnia temperatura powietrza [°C], średnia z lat " + ROK_OD + "-" + ROK_DO },
    { pole: "temp_max", tytul: "Średnia temperatura maksymalna w dzień [°C]" },
    { pole: "temp_min", tytul: "Średnia temperatura minimalna w nocy [°C]" },
    { pole: "opad_suma", tytul: "Suma opadów w miesiącu [mm]" },
    { pole: "dni_deszcz", tytul: "Liczba dni z opadem co najmniej 1 mm" }
  ];
  for (let t = 0; t < tabeleMiesieczne.length; t++) {
    md += "\n## " + tabeleMiesieczne[t].tytul + "\n\n";
    md += "| Miasto | " + NAZWY_MIES.join(" | ") + " |\n";
    md += "|---|---|---|---|---|---|---|---|---|---|---|---|---|\n";
    for (let i = 0; i < miasta.length; i++) {
      md += "| " + miasta[i].nazwa;
      for (let k = 0; k < 12; k++) {
        md += " | " + pole(miasta[i].miesiace[k][tabeleMiesieczne[t].pole]);
      }
      md += " |\n";
    }
  }
  fs.writeFileSync("data_podglad.md", md);
  console.log("Zapisano data_podglad.md");

  // 8. Wypisz braki danych, żeby było je widać od razu.
  let liczbaBrakow = 0;
  for (let i = 0; i < miasta.length; i++) {
    const klucze = Object.keys(miasta[i]);
    let brakujace = "";
    for (let k = 0; k < klucze.length; k++) {
      // pola kończące się na "_rok" i "_nazwy" tylko opisują inne pola, więc ich nie liczymy
      if (miasta[i][klucze[k]] === null && !klucze[k].endsWith("_rok") && !klucze[k].endsWith("_nazwy")) {
        brakujace += " " + klucze[k];
        liczbaBrakow += 1;
      }
    }
    if (brakujace !== "") {
      console.log("BRAK: " + miasta[i].nazwa + ":" + brakujace);
    }
  }
  console.log("Liczba braków w polach rocznych: " + liczbaBrakow);
}

main();

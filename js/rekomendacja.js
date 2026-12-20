// Rekomendacja: ocena 0-100 dla każdego miasta w najlepszym z zaznaczonych miesięcy.

const KRYTERIA = [
  { id: "temp", nazwa: "Temperatura", lewo: "chcę idealną", prawo: "byle w progach" },
  { id: "deszcz", nazwa: "Mało deszczu", lewo: "chcę sucho", prawo: "może padać" },
  { id: "ceny", nazwa: "Niskie ceny", lewo: "chcę tanio", prawo: "może być drożej" },
  { id: "bezp", nazwa: "Bezpieczeństwo", lewo: "chcę bezpiecznie", prawo: "mniej się liczy" },
  { id: "lot", nazwa: "Krótki lot", lewo: "chcę krótki lot", prawo: "długi lot też OK" }
];

// Słowne nazwy wag od 0 do 5.
const NAZWY_WAG = ["nie liczy się", "mało ważne", "trochę ważne", "ważne", "bardzo ważne", "najważniejsze"];

// 1. Pomocnicze: przeliczenie wartości na skalę 0-1 względem wszystkich miast.
function skala(miasta, pole, wartosc, imMniejTymLepiej) {
  const min = d3.min(miasta, function (d) { return d[pole]; });
  const max = d3.max(miasta, function (d) { return d[pole]; });
  if (wartosc === null) {
    return null;
  }
  if (max === min) {
    return 1;
  }
  const udzial = (wartosc - min) / (max - min);
  return imMniejTymLepiej ? 1 - udzial : udzial;
}

// Średnia z kilku ocen. Gdy którejś brakuje, nie zgadujemy.
function srednia(oceny) {
  if (oceny.includes(null)) {
    return null;
  }
  return d3.mean(oceny);
}

// 2. Pięć ocen cząstkowych dla miasta w miesiącu m.
function ocenyCzastkowe(miasta, miasto, m, ust) {
  const pogoda = miasto.miesiace[m];
  const srodek = (ust.tMin + ust.tMax) / 2;
  const polowa = Math.max((ust.tMax - ust.tMin) / 2, 1);
  const maxDeszcz = d3.max(miasta, function (d) {
    return d3.max(d.miesiace, function (x) { return x.dni_deszcz; });
  });
  return {
    temp: Math.max(0, 1 - Math.abs(pogoda.temp_max - srodek) / polowa),
    deszcz: 1 - pogoda.dni_deszcz / maxDeszcz,
    ceny: srednia([
      skala(miasta, "ceny_ogol", miasto.ceny_ogol, true),
      skala(miasta, "ceny_rest_hot", miasto.ceny_rest_hot, true)
    ]),
    bezp: srednia([
      skala(miasta, "bezp_noc", miasto.bezp_noc, false),
      skala(miasta, "bezp_kradziez_ankieta", miasto.bezp_kradziez_ankieta, true),
      skala(miasta, "bezp_napasc_ankieta", miasto.bezp_napasc_ankieta, true),
      skala(miasta, "bezp_zabojstwa", miasto.bezp_zabojstwa, true)
    ]),
    lot: skala(miasta, "czas_lotu_h", miasto.czas_lotu_h, true)
  };
}

// Ocena łączna = 100 * suma(waga * ocena) / suma wag.
// Kryterium bez danych pomijamy (razem z jego wagą) i oznaczamy ocenę jako niepełną.
function punktyZOcen(oceny, wagi) {
  let suma = 0;
  let sumaWag = 0;
  for (let k = 0; k < KRYTERIA.length; k++) {
    const id = KRYTERIA[k].id;
    if (oceny[id] === null) {
      continue;
    }
    suma += wagi[id] * oceny[id];
    sumaWag += wagi[id];
  }
  if (sumaWag === 0) {
    return 0;
  }
  return 100 * suma / sumaWag;
}

// Nazwy kryteriów, które się liczą, a nie mają danych.
function brakujaceKryteria(oceny, wagi) {
  const lista = [];
  for (let k = 0; k < KRYTERIA.length; k++) {
    if (oceny[KRYTERIA[k].id] === null && wagi[KRYTERIA[k].id] > 0) {
      lista.push(KRYTERIA[k].nazwa.toLowerCase());
    }
  }
  return lista;
}

// 3. Jedno miasto: najlepszy z zaznaczonych miesięcy.
// Gdy żaden miesiąc nie pasuje, pokazujemy miesiąc najbliższy spełnienia warunków.
function ocenWMiesiacach(miasta, miasto, ust) {
  let najlepszy = null;
  let najblizszy = null;
  for (let i = 0; i < ust.miesiace.length; i++) {
    const m = ust.miesiace[i];
    const ocena = ocenMiasto(miasto, m, ust);
    if (ocena.status === "pasuje") {
      const oceny = ocenyCzastkowe(miasta, miasto, m, ust);
      const punkty = punktyZOcen(oceny, ust.wagi);
      if (najlepszy === null || punkty > najlepszy.punkty) {
        najlepszy = { miasto: miasto, status: "pasuje", miesiac: m, punkty: punkty, oceny: oceny, powody: [],
          braki: ocena.braki, niepelna: brakujaceKryteria(oceny, ust.wagi) };
      }
    } else if (najblizszy === null || ocena.powody.length < najblizszy.powody.length) {
      najblizszy = { miasto: miasto, status: ocena.status, miesiac: m, punkty: null, oceny: null,
        powody: ocena.powody, braki: ocena.braki };
    }
  }
  if (najlepszy !== null) {
    return najlepszy;
  }
  if (najblizszy !== null) {
    najblizszy.oceny = ocenyCzastkowe(miasta, miasto, najblizszy.miesiac, ust);
    return najblizszy;
  }
  return { miasto: miasto, status: "odpada", miesiac: null, punkty: null, oceny: null,
    powody: ["nie zaznaczono żadnego miesiąca"], braki: [] };
}

// 4. Wszystkie miasta: pasujące od najlepszej oceny, potem odrzucone.
function ocenWszystkie(miasta, ust) {
  const pasujace = [];
  const reszta = [];
  for (let i = 0; i < miasta.length; i++) {
    const wynik = ocenWMiesiacach(miasta, miasta[i], ust);
    if (wynik.status === "pasuje") {
      pasujace.push(wynik);
    } else {
      reszta.push(wynik);
    }
  }
  // Oceny niepełne nie są porównywalne z pełnymi, więc stoją na końcu.
  pasujace.sort(function (a, b) {
    const roznica = (a.niepelna.length > 0) - (b.niepelna.length > 0);
    return roznica || b.punkty - a.punkty;
  });
  reszta.sort(function (a, b) {
    return a.powody.length - b.powody.length || a.miasto.nazwa.localeCompare(b.miasto.nazwa, "pl");
  });
  for (let i = 0; i < pasujace.length; i++) {
    pasujace[i].miejsce = i + 1;
  }
  return { pasujace: pasujace, reszta: reszta };
}

// 5. Czy zwycięzca zależy od wag: każdą wagę raz zerujemy i raz zwiększamy o 3.
function sprawdzStabilnosc(miasta, ust, idZwyciezcy) {
  let wygrane = 0;
  let proby = 0;
  for (let k = 0; k < KRYTERIA.length; k++) {
    const id = KRYTERIA[k].id;
    const warianty = [0, ust.wagi[id] + 3];
    for (let i = 0; i < warianty.length; i++) {
      const noweWagi = Object.assign({}, ust.wagi);
      noweWagi[id] = warianty[i];
      const wynik = ocenWszystkie(miasta, Object.assign({}, ust, { wagi: noweWagi }));
      if (wynik.pasujace.length === 0) {
        continue;
      }
      proby++;
      if (wynik.pasujace[0].miasto.id === idZwyciezcy) {
        wygrane++;
      }
    }
  }
  return { wygrane: wygrane, proby: proby };
}

// Surowe wartości pod paskami, żeby było widać, z czego wynika ocena.
function opisWartosci(id, miasto, m) {
  const pogoda = miasto.miesiace[m];
  if (id === "temp") {
    return liczba(pogoda.temp_max) + "°C w dzień, " + liczba(pogoda.temp_min) + "°C w nocy";
  }
  if (id === "deszcz") {
    return liczba(pogoda.dni_deszcz) + " dni z deszczem";
  }
  if (id === "ceny") {
    return "ceny " + liczba(miasto.ceny_ogol) + ", restauracje i hotele " + liczba(miasto.ceny_rest_hot) + " (UE = 100)";
  }
  if (id === "bezp") {
    return liczba(miasto.bezp_noc) + "% czuje się bezpiecznie nocą, zabójstwa " +
      liczba(miasto.bezp_zabojstwa) + " na 100 tys. (kraj)";
  }
  return liczba(miasto.czas_lotu_h) + " h z Warszawy";
}

// 6. Karta z radą: najważniejsza informacja na stronie.
function rysujRade(miasta, wynik, ust, nazwaOsoby) {
  const karta = d3.select("#rada");
  karta.html("");

  if (wynik.pasujace.length === 0) {
    karta.classed("pusta", true);
    karta.append("p").attr("class", "etykieta").text("Rada dla: " + nazwaOsoby);
    karta.append("h2").text("Żadne miasto nie spełnia wszystkich warunków");
    const blisko = wynik.reszta[0];
    if (blisko && blisko.miesiac !== null) {
      karta.append("p").text("Najbliżej jest " + blisko.miasto.nazwa + " (" + NAZWY_MIESIECY[blisko.miesiac] + "): " +
        blisko.powody.join("; ") + ". Poluzuj ten warunek w panelu po lewej.");
    } else {
      karta.append("p").text("Zaznacz co najmniej jeden miesiąc w panelu po lewej.");
    }
    return;
  }
  karta.classed("pusta", false);

  const pierwszy = wynik.pasujace[0];
  const lewa = karta.append("div").attr("class", "rada-lewa");
  lewa.append("p").attr("class", "etykieta").text("Najlepszy wybór dla: " + nazwaOsoby);
  lewa.append("h2").text(pierwszy.miasto.nazwa + ", " + NAZWY_MIESIECY[pierwszy.miesiac]);
  lewa.append("p").attr("class", "kraj").text(pierwszy.miasto.kraj + " · lot ok. " + liczba(pierwszy.miasto.czas_lotu_h) + " h");
  const punkty = lewa.append("p").attr("class", "punkty");
  punkty.append("span").text(Math.round(pierwszy.punkty));
  punkty.append("small").text(" / 100 pkt");

  // Mocne i słabe strony, tylko z kryteriów, które się liczą.
  const mocne = [];
  const slabe = [];
  for (let k = 0; k < KRYTERIA.length; k++) {
    const id = KRYTERIA[k].id;
    if (ust.wagi[id] === 0 || pierwszy.oceny[id] === null) {
      continue;
    }
    if (pierwszy.oceny[id] >= 0.7) {
      mocne.push(KRYTERIA[k].nazwa.toLowerCase());
    } else if (pierwszy.oceny[id] < 0.4) {
      slabe.push(KRYTERIA[k].nazwa.toLowerCase());
    }
  }
  lewa.append("p").text("Mocne strony: " + (mocne.join(", ") || "brak wyraźnych") + ".");
  if (slabe.length > 0) {
    lewa.append("p").text("Słabsze: " + slabe.join(", ") + ".");
  }
  if (pierwszy.niepelna.length > 0) {
    lewa.append("p").attr("class", "ostrzezenie").text("⚠ Ocena niepełna, brak danych: " + pierwszy.niepelna.join(", ") +
      ". Te kryteria nie zostały policzone.");
  }
  const niepelna = wynik.pasujace.find(function (d) { return d.niepelna.length > 0 && d.punkty > pierwszy.punkty; });
  if (pierwszy.niepelna.length === 0 && niepelna) {
    lewa.append("p").attr("class", "ostrzezenie").text("⚠ " + niepelna.miasto.nazwa + " (" + NAZWY_MIESIECY[niepelna.miesiac] +
      ") ma wyższą ocenę, " + Math.round(niepelna.punkty) + " pkt, ale liczoną bez: " + niepelna.niepelna.join(", ") +
      ". Dlatego stoi w rankingu za miastami z pełną oceną.");
  }
  if (wynik.pasujace.length > 1) {
    const drugi = wynik.pasujace[1];
    lewa.append("p").text("Drugie miejsce: " + drugi.miasto.nazwa + ", " + NAZWY_MIESIECY[drugi.miesiac] +
      " (" + Math.round(drugi.punkty) + " pkt).");
  }
  const test = sprawdzStabilnosc(miasta, ust, pierwszy.miasto.id);
  lewa.append("p").attr("class", "wskazowka").text("Pewność: to miasto wygrywa w " + test.wygrane + " z " + test.proby +
    " wariantów ważności kryteriów." + (test.wygrane < test.proby * 0.7 ? " Wynik zależy od tego, co jest dla Ciebie ważne." : ""));

  // Paski ocen cząstkowych z surowymi wartościami.
  const prawa = karta.append("div").attr("class", "rada-prawa");
  prawa.append("h3").text("Skąd ta ocena");
  for (let k = 0; k < KRYTERIA.length; k++) {
    const id = KRYTERIA[k].id;
    const brak = pierwszy.oceny[id] === null;
    const wiersz = prawa.append("div").attr("class", "skladnik").classed("nieliczone", ust.wagi[id] === 0 || brak);
    wiersz.append("span").attr("class", "nazwa").text(KRYTERIA[k].nazwa);
    wiersz.append("span").attr("class", "tor").append("span")
      .style("width", (brak ? 0 : Math.round(100 * pierwszy.oceny[id])) + "%");
    wiersz.append("span").attr("class", "wartosc").text(brak ? "?" : Math.round(100 * pierwszy.oceny[id]));
    let opis = opisWartosci(id, pierwszy.miasto, pierwszy.miesiac);
    if (brak) {
      opis = "brak danych dla tego kraju, nie liczone";
    } else if (ust.wagi[id] === 0) {
      opis = "nie liczy się w ocenie";
    }
    wiersz.append("span").attr("class", "opis-wartosci").text(opis);
  }
}

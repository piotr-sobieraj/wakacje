// Osoby i warunki. Ten plik tylko liczy, niczego nie rysuje.

const NAZWY_MIESIECY = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec",
  "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];
const SKROTY_MIESIECY = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const CALY_ROK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const WAKACJE = [6, 7];

// Progi i wagi osób to założenia zespołu, a nie dane ze źródeł.
const PERSONY = {
  rodzina: {
    nazwa: "Rodzina 2+2",
    opis: "Rodzice ok. 50 lat, dzieci 12 i 15 lat. Wakacje szkolne, bezpieczeństwo przede wszystkim.",
    miesiace: WAKACJE,
    tMin: 24, tMax: 30, deszcz: 5, lot: 4, ceny: 110, noc: 60, dopuscBraki: false,
    wagi: { temp: 3, deszcz: 3, ceny: 3, bezp: 5, lot: 3 }
  },
  para: {
    nazwa: "Para ok. 25 lat",
    opis: "Dowolny termin. Liczy się niska cena i dobra pogoda, może lecieć daleko.",
    miesiace: CALY_ROK,
    tMin: 22, tMax: 33, deszcz: 7, lot: 12, ceny: 100, noc: 0, dopuscBraki: false,
    wagi: { temp: 4, deszcz: 3, ceny: 5, bezp: 2, lot: 1 }
  },
  emeryt: {
    nazwa: "Emeryt 67 lat",
    opis: "Dowolny termin. Umiarkowane ciepło, krótki lot, tanio i bezpiecznie.",
    miesiace: CALY_ROK,
    tMin: 20, tMax: 28, deszcz: 8, lot: 3, ceny: 100, noc: 60, dopuscBraki: false,
    wagi: { temp: 4, deszcz: 2, ceny: 5, bezp: 5, lot: 3 }
  }
};

// Liczba z przecinkiem zamiast kropki, np. 27,6. Brak wartości to "brak".
function liczba(wartosc) {
  if (wartosc === null || wartosc === undefined) {
    return "brak";
  }
  return String(wartosc).replace(".", ",");
}

// Zwraca status miasta w miesiącu m: "pasuje", "odpada" albo "brak" (brak danych).
function ocenMiasto(miasto, m, warunki) {
  const pogoda = miasto.miesiace[m];
  const powody = [];
  const braki = [];

  // 1. Pogoda w danym miesiącu.
  if (pogoda.temp_max === null) {
    braki.push("temperatura");
  } else if (pogoda.temp_max < warunki.tMin) {
    powody.push("za zimno: " + liczba(pogoda.temp_max) + "°C, a chcesz od " + warunki.tMin + "°C");
  } else if (pogoda.temp_max > warunki.tMax) {
    powody.push("za gorąco: " + liczba(pogoda.temp_max) + "°C, a chcesz do " + warunki.tMax + "°C");
  }

  if (pogoda.dni_deszcz === null) {
    braki.push("dni deszczowe");
  } else if (pogoda.dni_deszcz > warunki.deszcz) {
    powody.push("za dużo deszczu: " + liczba(pogoda.dni_deszcz) + " dni, a chcesz najwyżej " + warunki.deszcz);
  }

  // 2. Wartości niezależne od miesiąca.
  if (miasto.czas_lotu_h === null) {
    braki.push("czas lotu");
  } else if (miasto.czas_lotu_h > warunki.lot) {
    powody.push("za długi lot: " + liczba(miasto.czas_lotu_h) + " h, a chcesz najwyżej " + liczba(warunki.lot) + " h");
  }

  if (miasto.ceny_ogol === null) {
    braki.push("ceny");
  } else if (miasto.ceny_ogol > warunki.ceny) {
    powody.push("za drogo: " + liczba(miasto.ceny_ogol) + ", a chcesz najwyżej " + warunki.ceny);
  }

  // Próg 0 oznacza, że bezpieczeństwo nie jest warunkiem.
  if (warunki.noc > 0) {
    if (miasto.bezp_noc === null) {
      braki.push("bezpieczeństwo nocą");
    } else if (miasto.bezp_noc < warunki.noc) {
      powody.push("mniej bezpiecznie nocą: " + liczba(miasto.bezp_noc) + "%, a chcesz co najmniej " + warunki.noc + "%");
    }
  }

  // 3. Niespełniony warunek jest ważniejszy niż brak danych.
  // Brak danych blokuje miasto, chyba że użytkownik dopuścił braki.
  let status = "pasuje";
  if (powody.length > 0) {
    status = "odpada";
  } else if (braki.length > 0 && !warunki.dopuscBraki) {
    status = "brak";
  }
  return { status: status, powody: powody, braki: braki };
}

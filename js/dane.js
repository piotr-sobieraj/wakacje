// Wczytanie danych, stan strony i odświeżanie widoków.

// Kraje Europy i Turcja: do widoku mapy "Europa". Aplikacja obejmuje wszystkie miasta.
const KRAJE_EUROPY = ["AT", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FR", "GR", "HR", "HU",
  "IE", "IT", "MT", "NL", "PL", "PT", "SE", "SI", "TR"];

// Kolory serii są w style.css (osobno dla jasnego i ciemnego motywu).
const KOLORY_SERII = ["var(--seria-0)", "var(--seria-1)", "var(--seria-2)", "var(--seria-3)"];
const SUWAKI = ["tMin", "tMax", "deszcz", "lot", "ceny", "noc"];
const JEDNOSTKI = { tMin: "°C", tMax: "°C", deszcz: " dni", lot: " h", ceny: "", noc: "%" };
const KLUCZ_WYGLADU = "doradca-podrozy-wyglad";

// 0. Wygląd: ciemny motyw i duży tekst. Klasy na <html>, kolory i rozmiary są w style.css.
function ustawWyglad(ciemny, duzy) {
  document.documentElement.classList.toggle("ciemny", ciemny);
  document.documentElement.classList.toggle("duzy", duzy);
  document.getElementById("przelacz-motyw").setAttribute("aria-pressed", ciemny);
  document.getElementById("przelacz-tekst").setAttribute("aria-pressed", duzy);
  try {
    localStorage.setItem(KLUCZ_WYGLADU, JSON.stringify({ ciemny: ciemny, duzy: duzy }));
  } catch (blad) {
    // Bez zapisu też działa.
  }
}

function przygotujWyglad() {
  // Na start: zapisany wybór albo ustawienie systemu.
  let wyglad = { ciemny: window.matchMedia("(prefers-color-scheme: dark)").matches, duzy: false };
  try {
    const zapis = JSON.parse(localStorage.getItem(KLUCZ_WYGLADU));
    if (zapis) {
      wyglad = zapis;
    }
  } catch (blad) {
    // Uszkodzony zapis pomijamy.
  }
  ustawWyglad(Boolean(wyglad.ciemny), Boolean(wyglad.duzy));
  document.getElementById("przelacz-motyw").addEventListener("click", function () {
    ustawWyglad(!document.documentElement.classList.contains("ciemny"), document.documentElement.classList.contains("duzy"));
  });
  document.getElementById("przelacz-tekst").addEventListener("click", function () {
    ustawWyglad(document.documentElement.classList.contains("ciemny"), !document.documentElement.classList.contains("duzy"));
  });
}
przygotujWyglad();

let wszystkieMiasta = [];
let persona = "rodzina";
let wybrane = [null, null, null, null]; // identyfikatory miast; miejsce w tablicy = kolor
let wlasnyWybor = false;                // false: porównujemy automatycznie trzy najlepsze

// 1. Odczyt i ustawianie kontrolek.
function czytajUstawienia() {
  const ust = { miesiace: [], wagi: {}, dopuscBraki: document.getElementById("dopusc-braki").checked };
  for (let m = 0; m < 12; m++) {
    if (document.getElementById("miesiac-" + m).checked) {
      ust.miesiace.push(m);
    }
  }
  for (let i = 0; i < SUWAKI.length; i++) {
    ust[SUWAKI[i]] = Number(document.getElementById(SUWAKI[i]).value);
  }
  for (let k = 0; k < KRYTERIA.length; k++) {
    ust.wagi[KRYTERIA[k].id] = Number(document.getElementById("waga-" + KRYTERIA[k].id).value);
  }
  return ust;
}

function ustawKontrolki(ust) {
  zaznaczMiesiace(ust.miesiace);
  document.getElementById("dopusc-braki").checked = Boolean(ust.dopuscBraki);
  for (let i = 0; i < SUWAKI.length; i++) {
    document.getElementById(SUWAKI[i]).value = ust[SUWAKI[i]];
  }
  pilnujTemperatury("tMax"); // na wszelki wypadek: „od” nie wyżej niż „do”
  for (let k = 0; k < KRYTERIA.length; k++) {
    document.getElementById("waga-" + KRYTERIA[k].id).value = ust.wagi[KRYTERIA[k].id];
  }
}

// Suwaki temperatury współpracują: „od” nie może przejść za „do” i odwrotnie.
// ruszony = id suwaka, który przesuwa użytkownik. Gdy przekroczy drugi,
// pcha go przed sobą (ta sama temperatura na obu jest dozwolona).
function pilnujTemperatury(ruszony) {
  const od = document.getElementById("tMin");
  const doo = document.getElementById("tMax");
  // 1. Porównujemy liczby, bo value suwaka to tekst
  if (Number(od.value) > Number(doo.value)) {
    // 2. Drugi suwak dostaje wartość tego, którym ktoś ruszył
    if (ruszony === "tMin") {
      doo.value = od.value; // „od” w górę pcha „do”
    } else {
      od.value = doo.value; // „do” w dół pcha „od”
    }
  }
}

function zaznaczMiesiace(miesiace) {
  for (let m = 0; m < 12; m++) {
    document.getElementById("miesiac-" + m).checked = miesiace.includes(m);
  }
}

// Czy użytkownik zmienił coś względem ustawień wybranej osoby.
function czyZmienione(ust) {
  const wzor = PERSONY[persona];
  if (ust.miesiace.join(",") !== wzor.miesiace.join(",") || ust.dopuscBraki !== wzor.dopuscBraki) {
    return true;
  }
  for (let i = 0; i < SUWAKI.length; i++) {
    if (ust[SUWAKI[i]] !== wzor[SUWAKI[i]]) {
      return true;
    }
  }
  for (let k = 0; k < KRYTERIA.length; k++) {
    if (ust.wagi[KRYTERIA[k].id] !== wzor.wagi[KRYTERIA[k].id]) {
      return true;
    }
  }
  return false;
}

// 2. Osoby.
function ustawPersone(nazwa) {
  persona = nazwa;
  wlasnyWybor = false;
  ustawKontrolki(PERSONY[nazwa]);
  odswiez();
}

function oznaczPersone(ust) {
  d3.selectAll(".karta-osoby")
    .classed("wybrana", function () { return this.dataset.persona === persona; })
    .attr("aria-pressed", function () { return this.dataset.persona === persona; });
  const zmienione = czyZmienione(ust);
  document.getElementById("stan-osoby").textContent =
    "Ustawienia dla: " + PERSONY[persona].nazwa + (zmienione ? " (zmienione przez Ciebie)" : "");
  const przywroc = document.getElementById("przywroc");
  przywroc.hidden = !zmienione;
  przywroc.textContent = "↺ Przywróć ustawienia: " + PERSONY[persona].nazwa;
}

// 3. Porównanie i podświetlanie.
function przelaczMiasto(id) {
  wlasnyWybor = true;
  const miejsce = wybrane.indexOf(id);
  if (miejsce >= 0) {
    wybrane[miejsce] = null;
  } else if (wybrane.indexOf(null) >= 0) {
    wybrane[wybrane.indexOf(null)] = id;
  } else {
    alert("Można porównać najwyżej 4 miasta. Usuń jedno z nich.");
  }
  ukryjDymek();
  odswiez();
}

// Dopóki użytkownik sam nie wybierze miast, porównujemy trzy najlepsze.
function uzupelnijWybrane(pasujace) {
  if (wlasnyWybor) {
    return;
  }
  wybrane = [null, null, null, null];
  for (let i = 0; i < Math.min(3, pasujace.length); i++) {
    wybrane[i] = pasujace[i].miasto.id;
  }
}

// To samo miasto podświetlamy na mapie, w tabelach i na wykresach.
function podswietl(id) {
  d3.selectAll("[data-id]")
    .classed("przygaszone", function () { return id !== null && this.dataset.id !== id; })
    .classed("podswietlone", function () { return id !== null && this.dataset.id === id; });
}

function przelaczMiesiac(m) {
  const pole = document.getElementById("miesiac-" + m);
  pole.checked = !pole.checked;
  ukryjDymek();
  odswiez();
}

// 4. Odświeżenie wszystkich widoków.
function odswiez() {
  const ust = czytajUstawienia();
  for (let i = 0; i < SUWAKI.length; i++) {
    document.getElementById("w-" + SUWAKI[i]).textContent = liczba(ust[SUWAKI[i]]) + JEDNOSTKI[SUWAKI[i]];
  }
  for (let k = 0; k < KRYTERIA.length; k++) {
    document.getElementById("w-waga-" + KRYTERIA[k].id).textContent = NAZWY_WAG[ust.wagi[KRYTERIA[k].id]];
  }
  oznaczPersone(ust);

  const wynik = ocenWszystkie(wszystkieMiasta, ust);
  uzupelnijWybrane(wynik.pasujace);
  const wszystkie = wynik.pasujace.concat(wynik.reszta);

  const kolory = {};
  const doPorownania = [];
  for (let i = 0; i < wybrane.length; i++) {
    const znaleziony = wszystkie.find(function (d) { return d.miasto.id === wybrane[i]; });
    if (znaleziony) {
      kolory[znaleziony.miasto.id] = KOLORY_SERII[i];
      doPorownania.push({ wynik: znaleziony, kolor: KOLORY_SERII[i] });
    }
  }

  pokazKomunikat(ust, wynik);
  rysujRade(wszystkieMiasta, wynik, ust, PERSONY[persona].nazwa);
  rysujRanking(wynik.pasujace, kolory);
  rysujOdrzucone(wynik.reszta);
  ustawZakresMapy(document.querySelector("input[name=zakres]:checked").value, wynik.pasujace);
  rysujMiasta(wszystkie, kolory, przelaczMiasto, podswietl);
  rysujPorownanie(doPorownania, ust);
  rysujKalendarz(wszystkieMiasta, ust, przelaczMiesiac, przelaczMiasto);
}

function pokazKomunikat(ust, wynik) {
  let tekst = "";
  if (ust.miesiace.length === 0) {
    tekst = "Zaznacz co najmniej jeden miesiąc.";
  } else {
    let kiedy = "w dowolnym miesiącu";
    if (ust.miesiace.length < 12) {
      kiedy = "w: " + ust.miesiace.map(function (m) { return NAZWY_MIESIECY[m]; }).join(", ");
    }
    tekst = "Pasuje " + wynik.pasujace.length + " z " + wszystkieMiasta.length + " miast " + kiedy + ".";
    const bezDanych = wynik.reszta.filter(function (d) { return d.status === "brak"; }).length;
    if (bezDanych > 0) {
      tekst += " " + bezDanych + " nie da się sprawdzić z braku danych.";
    }
  }
  document.getElementById("komunikat").textContent = tekst;
}

// 5. Tabele.
function dodajWiersz(tabela, komorki, rodzaj) {
  const wiersz = tabela.append("tr");
  for (let i = 0; i < komorki.length; i++) {
    wiersz.append(rodzaj).text(komorki[i] === null ? "brak" : komorki[i]);
  }
  return wiersz;
}

function rysujRanking(pasujace, kolory) {
  const tabela = d3.select("#ranking");
  tabela.html("");
  dodajWiersz(tabela, ["#", "Miasto", "Najlepiej", "Ocena", "°C", "Deszcz", "Lot h", "Porównaj"], "th");
  if (pasujace.length === 0) {
    tabela.append("tr").append("td").attr("colspan", 8).text("Brak pasujących miast. Poluzuj warunki po lewej.");
    return;
  }
  for (let i = 0; i < pasujace.length; i++) {
    const w = pasujace[i];
    const pogoda = w.miasto.miesiace[w.miesiac];
    const wiersz = tabela.append("tr").attr("data-id", w.miasto.id)
      .on("mouseenter", function () { podswietl(w.miasto.id); })
      .on("mouseleave", function () { podswietl(null); });
    wiersz.append("td").text(w.miejsce);
    const nazwa = wiersz.append("td");
    nazwa.append("strong").text(w.miasto.nazwa);
    if (w.niepelna.length > 0) {
      nazwa.append("span").attr("class", "ostrzezenie").attr("title", "Ocena bez: " + w.niepelna.join(", "))
        .text(" ⚠ niepełna");
    }
    wiersz.append("td").text(SKROTY_MIESIECY[w.miesiac]);
    const ocena = wiersz.append("td").attr("class", "ocena");
    ocena.append("span").attr("class", "tor").append("span").style("width", Math.round(w.punkty) + "%");
    ocena.append("span").text(Math.round(w.punkty));
    wiersz.append("td").text(liczba(pogoda.temp_max));
    wiersz.append("td").text(liczba(pogoda.dni_deszcz));
    wiersz.append("td").text(liczba(w.miasto.czas_lotu_h));
    const pole = wiersz.append("td");
    if (kolory[w.miasto.id]) {
      pole.append("i").attr("class", "znak").style("background", kolory[w.miasto.id]);
    }
    pole.append("input").attr("type", "checkbox")
      .attr("aria-label", "Porównaj: " + w.miasto.nazwa)
      .property("checked", Boolean(kolory[w.miasto.id]))
      .on("change", function () { przelaczMiasto(w.miasto.id); });
  }
}

function rysujOdrzucone(reszta) {
  const bezDanych = reszta.filter(function (d) { return d.status === "brak"; }).length;
  d3.select("#t-odrzucone").text("Odrzucone: " + (reszta.length - bezDanych) + ", bez danych: " + bezDanych + " (pokaż powody)");
  const tabela = d3.select("#odrzucone");
  tabela.html("");
  dodajWiersz(tabela, ["Miasto", "Najbliżej w", "Dlaczego odpada"], "th");
  for (let i = 0; i < reszta.length; i++) {
    const w = reszta[i];
    let powody = w.powody.join("; ");
    if (w.status === "brak") {
      powody = "nie da się ocenić, brak danych: " + w.braki.join(", ");
    }
    const wiersz = dodajWiersz(tabela, [w.miasto.nazwa, w.miesiac === null ? "-" : SKROTY_MIESIECY[w.miesiac], powody], "td");
    wiersz.attr("data-id", w.miasto.id)
      .on("mouseenter", function () { podswietl(w.miasto.id); })
      .on("mouseleave", function () { podswietl(null); });
  }
}

// 6. Porównanie wybranych miast.
function rysujPorownanie(doPorownania, ust) {
  const pusto = doPorownania.length === 0;
  document.getElementById("brak-wyboru").hidden = !pusto;
  document.getElementById("tresc-porownania").hidden = pusto;
  if (pusto) {
    return;
  }

  const legenda = d3.select("#legenda-porownania");
  legenda.html("");
  for (let i = 0; i < doPorownania.length; i++) {
    const w = doPorownania[i].wynik;
    const pozycja = legenda.append("span").attr("class", "chip");
    pozycja.append("i").attr("class", "znak").style("background", doPorownania[i].kolor);
    pozycja.append("span").text(" " + w.miasto.nazwa + (w.miesiac === null ? "" : ", " + SKROTY_MIESIECY[w.miesiac]) +
      (w.status === "pasuje" ? "" : " (odpada)"));
    pozycja.append("button").attr("type", "button").attr("aria-label", "Usuń " + w.miasto.nazwa).text("×")
      .on("click", function () { przelaczMiasto(w.miasto.id); });
  }
  if (!wlasnyWybor) {
    legenda.append("span").attr("class", "wskazowka").text("Na start porównujemy trzy najlepsze.");
  }

  const serie = doPorownania.map(function (d) {
    return { id: d.wynik.miasto.id, miasto: d.wynik.miasto, nazwa: d.wynik.miasto.nazwa, kolor: d.kolor,
      miesiac: d.wynik.miesiac, oceny: d.wynik.oceny || {} };
  });
  rysujRadar(d3.select("#radar"), serie);
  rysujLinie("#linie-temp", serie, "temp_max", ust.miesiace, [ust.tMin, ust.tMax]);
  rysujLinie("#linie-deszcz", serie, "dni_deszcz", ust.miesiace, [ust.deszcz]);

  const tabela = d3.select("#tabela-porownania");
  tabela.html("");
  dodajWiersz(tabela, ["Miasto", "Miesiąc", "Ocena", "°C w dzień", "°C w nocy", "Dni z deszczem",
    "Ceny (UE=100)", "Restauracje i hotele", "Bezpiecznie nocą %", "Zabójstwa /100 tys. (kraj)", "Lot h"], "th");
  for (let i = 0; i < doPorownania.length; i++) {
    const w = doPorownania[i].wynik;
    const m = w.miesiac;
    const pogoda = m === null ? {} : w.miasto.miesiace[m];
    const wiersz = dodajWiersz(tabela, [w.miasto.nazwa, m === null ? "-" : NAZWY_MIESIECY[m],
      w.status === "pasuje" ? Math.round(w.punkty) : "odpada",
      liczba(pogoda.temp_max), liczba(pogoda.temp_min), liczba(pogoda.dni_deszcz),
      liczba(w.miasto.ceny_ogol), liczba(w.miasto.ceny_rest_hot), liczba(w.miasto.bezp_noc),
      liczba(w.miasto.bezp_zabojstwa), liczba(w.miasto.czas_lotu_h)], "td");
    wiersz.attr("data-id", w.miasto.id);
    wiersz.select("td").insert("i", ":first-child").attr("class", "znak").style("background", doPorownania[i].kolor);
  }
}

// 7. Przygotowanie kontrolek, które powstają z kodu.
function przygotujKontrolki() {
  const persony = d3.select("#persony");
  const klucze = Object.keys(PERSONY);
  for (let i = 0; i < klucze.length; i++) {
    const klucz = klucze[i];
    const karta = persony.append("button").attr("type", "button").attr("class", "karta-osoby")
      .attr("data-persona", klucz)
      .on("click", function () { ustawPersone(klucz); });
    karta.append("strong").text(PERSONY[klucz].nazwa);
    karta.append("span").text(PERSONY[klucz].opis);
  }

  for (let m = 0; m < 12; m++) {
    const etykieta = d3.select("#miesiace").append("label").attr("title", NAZWY_MIESIECY[m]);
    etykieta.append("input").attr("type", "checkbox").attr("id", "miesiac-" + m);
    etykieta.append("span").text(SKROTY_MIESIECY[m]);
  }

  for (let k = 0; k < KRYTERIA.length; k++) {
    const etykieta = d3.select("#wagi").append("label");
    etykieta.append("span").text(KRYTERIA[k].nazwa + ": ");
    etykieta.append("output").attr("id", "w-waga-" + KRYTERIA[k].id);
    etykieta.append("input").attr("type", "range").attr("id", "waga-" + KRYTERIA[k].id)
      .attr("min", 0).attr("max", 5).attr("step", 1);
    const konce = etykieta.append("span").attr("class", "konce");
    konce.append("span").text("← " + KRYTERIA[k].lewo);
    konce.append("span").text(KRYTERIA[k].prawo + " →");
  }

  d3.selectAll("#filtry input[type=range]").on("input", function () {
    if (this.id === "tMin" || this.id === "tMax") pilnujTemperatury(this.id);
    odswiez();
  });
  d3.selectAll("#filtry input[type=checkbox]").on("change", odswiez);
  d3.select("#m-wakacje").on("click", function () { zaznaczMiesiace(WAKACJE); odswiez(); });
  d3.select("#m-rok").on("click", function () { zaznaczMiesiace(CALY_ROK); odswiez(); });
  d3.select("#m-zadne").on("click", function () { zaznaczMiesiace([]); odswiez(); });
  d3.select("#przywroc").on("click", function () { ustawPersone(persona); });
  d3.selectAll("input[name=zakres]").on("change", odswiez);
}

// 8. Start: wczytaj dane i granice państw.
// Ustawień nie zapamiętujemy: po odświeżeniu strona zawsze wraca do domyślnej persony.
Promise.all([
  d3.json("data.json"),
  d3.json("raw/mapa/ne_50m_admin_0_countries.geojson")
]).then(function (pliki) {
  wszystkieMiasta = pliki[0].miasta;

  przygotujKontrolki();
  rysujPodklad(pliki[1], wszystkieMiasta);

  ustawPersone("rodzina");
}).catch(function (blad) {
  document.getElementById("komunikat").textContent =
    "BŁĄD: " + blad + ". Uruchom stronę przez Live Server, a nie prosto z dysku.";
});

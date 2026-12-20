// Mapa z miastami.

const MAPA_SZER = 520;
const MAPA_WYS = 430;

let odwzorowanie = null;
let punktyMiast = null;
let punktyEuropy = null;

// 1. Podkład rysujemy raz.
function rysujPodklad(granice, miasta) {
  punktyMiast = { type: "MultiPoint", coordinates: [] };
  for (let i = 0; i < miasta.length; i++) {
    punktyMiast.coordinates.push([miasta[i].lon, miasta[i].lat]);
  }
  punktyEuropy = { type: "MultiPoint", coordinates: [] };
  for (let i = 0; i < miasta.length; i++) {
    if (KRAJE_EUROPY.includes(miasta[i].kod_iso)) {
      punktyEuropy.coordinates.push([miasta[i].lon, miasta[i].lat]);
    }
  }
  odwzorowanie = d3.geoMercator().clipExtent([[0, 0], [MAPA_SZER, MAPA_WYS]]);
  ustawZakresMapy("swiat", []);

  const svg = d3.select("#mapa");
  svg.append("rect").attr("width", MAPA_SZER).attr("height", MAPA_WYS).style("fill", "var(--mapa-morze)");
  svg.append("g")
    .selectAll("path")
    .data(granice.features)
    .join("path")
    .attr("class", "panstwo")
    .attr("d", d3.geoPath(odwzorowanie))
    .style("fill", "var(--mapa-lad)")
    .style("stroke", "var(--mapa-granica)")
    .attr("stroke-width", 0.6);
  svg.append("g").attr("id", "punkty");
}

// Zakres mapy: "pasujace" (przybliżenie na pasujące miasta), "europa" albo "swiat".
function ustawZakresMapy(tryb, pasujace) {
  // Do przybliżenia potrzebne są co najmniej dwa różne punkty.
  if (tryb === "pasujace" && pasujace.length < 2) {
    tryb = "swiat";
  }
  if (tryb === "swiat") {
    odwzorowanie.scale(82).center([0, 0]).translate([MAPA_SZER / 2, 250]);
  } else {
    let punkty = punktyEuropy;
    if (tryb === "pasujace") {
      punkty = { type: "MultiPoint", coordinates: pasujace.map(function (d) { return [d.miasto.lon, d.miasto.lat]; }) };
    }
    // Prawy margines zostawiamy na podpisy miast.
    odwzorowanie.fitExtent([[25, 25], [MAPA_SZER - 75, MAPA_WYS - 25]], punkty);
    // Nie przybliżamy bardziej niż na Europę, żeby było widać, gdzie jesteśmy.
    if (odwzorowanie.scale() > 1400) {
      const srodek = odwzorowanie.invert([(MAPA_SZER - 50) / 2, MAPA_WYS / 2]);
      odwzorowanie.scale(1400);
      const xy = odwzorowanie(srodek);
      const t = odwzorowanie.translate();
      odwzorowanie.translate([t[0] + (MAPA_SZER - 50) / 2 - xy[0], t[1] + MAPA_WYS / 2 - xy[1]]);
    }
  }
  d3.selectAll("#mapa path.panstwo").attr("d", d3.geoPath(odwzorowanie));
}

// 2. Miasta rysujemy po każdej zmianie warunków.
// Najpierw odrzucone, potem pasujące, żeby pasujące były na wierzchu.
function rysujMiasta(wyniki, kolory, poKliknieciu, poNajechaniu) {
  const warstwa = d3.select("#punkty");
  warstwa.html("");
  const calySwiat = odwzorowanie.scale() < 120;

  for (let i = wyniki.length - 1; i >= 0; i--) {
    const wynik = wyniki[i];
    const miasto = wynik.miasto;
    const xy = odwzorowanie([miasto.lon, miasto.lat]);
    const grupa = warstwa.append("g")
      .attr("class", "miasto")
      .attr("data-id", miasto.id)
      .attr("transform", "translate(" + xy[0] + "," + xy[1] + ")")
      .style("cursor", "pointer");

    // Obwódka w kolorze serii: miasto jest w porównaniu.
    if (kolory[miasto.id]) {
      grupa.append("circle").attr("r", 13).style("fill", "none")
        .style("stroke", kolory[miasto.id]).attr("stroke-width", 3);
    }

    // Status widać po kolorze, kształcie i numerze.
    if (wynik.status === "pasuje") {
      grupa.append("circle").attr("r", 9).style("fill", "var(--pasuje)")
        .style("stroke", "var(--karta)").attr("stroke-width", 2);
      grupa.append("text").attr("class", "numer").attr("y", 3.5).attr("text-anchor", "middle")
        .text(wynik.miejsce);
      if (!calySwiat) {
        grupa.append("text").attr("class", "podpis").attr("x", 13).attr("y", 4).text(miasto.nazwa);
      }
    } else if (wynik.status === "brak") {
      grupa.append("rect").attr("x", -5).attr("y", -5).attr("width", 10).attr("height", 10)
        .style("fill", "var(--brak)").style("stroke", "var(--karta)").attr("stroke-width", 1.5);
    } else {
      grupa.append("path").attr("d", "M-4,-4L4,4M-4,4L4,-4")
        .style("stroke", "var(--odpada)").attr("stroke-width", 2.5);
    }

    // Większe niewidoczne koło ułatwia trafienie myszą.
    grupa.append("circle").attr("r", 13).style("fill", "transparent");

    dodajDymek(grupa, opisWyniku(wynik));
    grupa.on("click", function () { poKliknieciu(miasto.id); });
    grupa.on("mouseenter.podswietl", function () { poNajechaniu(miasto.id); });
    grupa.on("mouseleave.podswietl", function () { poNajechaniu(null); });
  }
}

function opisWyniku(wynik) {
  let opis = wynik.miasto.nazwa + ", " + wynik.miasto.kraj;
  if (wynik.status === "pasuje") {
    opis += "\n" + wynik.miejsce + ". miejsce, " + Math.round(wynik.punkty) + " pkt, najlepiej: " + NAZWY_MIESIECY[wynik.miesiac];
    if (wynik.niepelna.length > 0) {
      opis += "\nocena niepełna, brak danych: " + wynik.niepelna.join(", ");
    }
  } else {
    if (wynik.miesiac !== null) {
      opis += "\nnajbliżej w: " + NAZWY_MIESIECY[wynik.miesiac];
    }
    if (wynik.powody.length > 0) {
      opis += "\n" + wynik.powody.join("\n");
    }
    if (wynik.braki.length > 0) {
      opis += "\nbrak danych: " + wynik.braki.join(", ");
    }
  }
  return opis + "\nKliknij, żeby porównać.";
}

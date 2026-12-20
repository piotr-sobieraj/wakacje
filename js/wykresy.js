// Dymek, wykresy porównania i kalendarz.

// 1. Jeden dymek dla całej strony.
function pokazDymek(zdarzenie, tekst) {
  const dymek = document.getElementById("dymek");
  dymek.textContent = tekst;
  dymek.hidden = false;
  const x = Math.min(zdarzenie.clientX + 12, window.innerWidth - dymek.offsetWidth - 8);
  const y = Math.min(zdarzenie.clientY + 12, window.innerHeight - dymek.offsetHeight - 8);
  dymek.style.left = x + "px";
  dymek.style.top = y + "px";
}

function ukryjDymek() {
  document.getElementById("dymek").hidden = true;
}

// Nazwy zdarzeń z ".dymek", żeby nie nadpisać innych obsług tego samego zdarzenia.
function dodajDymek(element, tekst) {
  element
    .on("mousemove.dymek", function (zdarzenie) { pokazDymek(zdarzenie, tekst); })
    .on("mouseleave.dymek", ukryjDymek);
}

// 2. Linie: wartość przez 12 miesięcy dla każdego porównywanego miasta.
function rysujLinie(idSvg, serie, pole, miesiace, progi) {
  const svg = d3.select(idSvg);
  svg.html("");

  let wartosci = progi.slice();
  for (let i = 0; i < serie.length; i++) {
    for (let k = 0; k < 12; k++) {
      wartosci.push(serie[i].miasto.miesiace[k][pole]);
    }
  }

  const x = d3.scalePoint().domain(d3.range(12)).range([36, 372]);
  const y = d3.scaleLinear().domain([Math.min(0, d3.min(wartosci)), d3.max(wartosci)]).nice().range([190, 12]);
  const krok = x(1) - x(0);

  // Pasy zaznaczonych miesięcy.
  for (let i = 0; i < miesiace.length; i++) {
    svg.append("rect").attr("x", x(miesiace[i]) - krok / 2).attr("y", 12)
      .attr("width", krok).attr("height", 178).style("fill", "var(--akcent-jasny)");
  }

  // Siatka i osie.
  const liczby = y.ticks(5);
  for (let i = 0; i < liczby.length; i++) {
    svg.append("line").attr("x1", 36).attr("x2", 372).attr("y1", y(liczby[i])).attr("y2", y(liczby[i]))
      .style("stroke", "var(--siatka)");
    svg.append("text").attr("x", 30).attr("y", y(liczby[i]) + 4).attr("text-anchor", "end").text(liczby[i]);
  }
  for (let k = 0; k < 12; k++) {
    svg.append("text").attr("x", x(k)).attr("y", 208).attr("text-anchor", "middle")
      .style("font-weight", miesiace.includes(k) ? "700" : "400")
      .text(SKROTY_MIESIECY[k]);
  }

  // Progi użytkownika.
  for (let i = 0; i < progi.length; i++) {
    svg.append("line").attr("x1", 36).attr("x2", 372).attr("y1", y(progi[i])).attr("y2", y(progi[i]))
      .style("stroke", "var(--tekst-slaby)").attr("stroke-dasharray", "4 4");
  }

  // Linie miast. Nazwy na końcach są rozsuwane, żeby się nie nakładały.
  const podpisy = [];
  for (let i = 0; i < serie.length; i++) {
    const miesiaceMiasta = serie[i].miasto.miesiace;
    const grupa = svg.append("g").attr("class", "seria").attr("data-id", serie[i].miasto.id);
    const linia = d3.line()
      .x(function (d, k) { return x(k); })
      .y(function (d) { return y(d[pole]); })
      .defined(function (d) { return d[pole] !== null; });
    grupa.append("path").attr("d", linia(miesiaceMiasta)).style("fill", "none")
      .style("stroke", serie[i].kolor).attr("stroke-width", 2);
    if (serie[i].miesiac !== null) {
      grupa.append("circle").attr("cx", x(serie[i].miesiac)).attr("cy", y(miesiaceMiasta[serie[i].miesiac][pole]))
        .attr("r", 4.5).style("fill", serie[i].kolor).style("stroke", "var(--karta)").attr("stroke-width", 2);
    }
    podpisy.push({ nazwa: serie[i].miasto.nazwa, y: y(miesiaceMiasta[11][pole]) });
  }
  podpisy.sort(function (a, b) { return a.y - b.y; });
  for (let i = 0; i < podpisy.length; i++) {
    if (i > 0 && podpisy[i].y < podpisy[i - 1].y + 13) {
      podpisy[i].y = podpisy[i - 1].y + 13;
    }
    svg.append("text").attr("x", 380).attr("y", podpisy[i].y + 4).text(podpisy[i].nazwa);
  }

  // Pasy pod myszą: dymek z wartościami wszystkich miast w miesiącu.
  for (let k = 0; k < 12; k++) {
    let opis = NAZWY_MIESIECY[k];
    for (let i = 0; i < serie.length; i++) {
      opis += "\n" + serie[i].miasto.nazwa + ": " + liczba(serie[i].miasto.miesiace[k][pole]);
    }
    const pas = svg.append("rect").attr("x", x(k) - krok / 2).attr("y", 12).attr("width", krok).attr("height", 178)
      .style("fill", "transparent");
    dodajDymek(pas, opis);
  }
}

// 3. Wykres radarowy: pięć kryteriów, oceny od 0 do 1.
function rysujRadar(svg, serie) {
  svg.html("");
  svg.attr("viewBox", "0 0 460 320");
  const srodekX = 230;
  const srodekY = 165;
  const promien = 115;

  function punkt(k, wartosc) {
    const kat = 2 * Math.PI * k / KRYTERIA.length - Math.PI / 2;
    return [srodekX + Math.cos(kat) * promien * wartosc, srodekY + Math.sin(kat) * promien * wartosc];
  }

  // Siatka: cztery pięciokąty i osie z nazwami.
  const poziomy = [0.25, 0.5, 0.75, 1];
  for (let p = 0; p < poziomy.length; p++) {
    const rogi = KRYTERIA.map(function (d, k) { return punkt(k, poziomy[p]); });
    svg.append("polygon").attr("points", rogi.join(" ")).style("fill", "none").style("stroke", "var(--siatka)");
    svg.append("text").attr("x", srodekX + 4).attr("y", srodekY - promien * poziomy[p] - 2)
      .style("fill", "var(--tekst-slaby)").text(100 * poziomy[p]);
  }
  for (let k = 0; k < KRYTERIA.length; k++) {
    const koniec = punkt(k, 1);
    svg.append("line").attr("x1", srodekX).attr("y1", srodekY).attr("x2", koniec[0]).attr("y2", koniec[1])
      .style("stroke", "var(--siatka)");
    const napis = punkt(k, 1.16);
    let kotwica = "middle";
    if (napis[0] > srodekX + 10) {
      kotwica = "start";
    } else if (napis[0] < srodekX - 10) {
      kotwica = "end";
    }
    svg.append("text").attr("x", napis[0]).attr("y", napis[1] + 4).attr("text-anchor", kotwica)
      .style("font-weight", "700").text(KRYTERIA[k].nazwa);
  }

  // Wielokąty miast.
  for (let i = 0; i < serie.length; i++) {
    const grupa = svg.append("g").attr("class", "seria").attr("data-id", serie[i].id);
    // Brak danych rysujemy w środku pustym kółkiem, a nie jako zero.
    const rogi = KRYTERIA.map(function (d, k) { return punkt(k, serie[i].oceny[d.id] || 0); });
    grupa.append("polygon").attr("points", rogi.join(" ")).style("fill", serie[i].kolor).attr("fill-opacity", 0.08)
      .style("stroke", serie[i].kolor).attr("stroke-width", 2);
    for (let k = 0; k < KRYTERIA.length; k++) {
      const ocena = serie[i].oceny[KRYTERIA[k].id];
      const brak = ocena === null || ocena === undefined;
      const kropka = grupa.append("circle").attr("cx", rogi[k][0]).attr("cy", rogi[k][1]).attr("r", 4.5)
        .style("fill", brak ? "var(--karta)" : serie[i].kolor).style("stroke", brak ? serie[i].kolor : "var(--karta)").attr("stroke-width", 2);
      dodajDymek(kropka, serie[i].nazwa + ", " + KRYTERIA[k].nazwa + ": " +
        (brak ? "brak danych" : Math.round(100 * ocena)));
    }
  }
}

// 4. Kalendarz: miasta w wierszach, miesiące w kolumnach.
function rysujKalendarz(miasta, ust, poKliknieciuMiesiaca, poKliknieciuMiasta) {
  const svg = d3.select("#kalendarz");
  svg.html("");

  const wiersze = [];
  for (let i = 0; i < miasta.length; i++) {
    const oceny = [];
    let ile = 0;
    for (let k = 0; k < 12; k++) {
      const ocena = ocenMiasto(miasta[i], k, ust);
      oceny.push(ocena);
      if (ocena.status !== "odpada") {
        ile++;
      }
    }
    wiersze.push({ miasto: miasta[i], oceny: oceny, ile: ile });
  }
  wiersze.sort(function (a, b) {
    return b.ile - a.ile || a.miasto.nazwa.localeCompare(b.miasto.nazwa, "pl");
  });

  // Miasta, które nie pasują w żadnym miesiącu, wypisujemy w jednym zdaniu.
  const widoczne = wiersze.filter(function (d) { return d.ile > 0; });
  const nigdy = wiersze.filter(function (d) { return d.ile === 0; });
  d3.select("#nigdy").text(nigdy.length === 0 ? "" : "Nie pasują w żadnym miesiącu: " +
    nigdy.map(function (d) { return d.miasto.nazwa; }).join(", ") + ".");

  const lewo = 110;
  const szer = 40;
  const wysokosc = 30 + widoczne.length * 24;
  svg.attr("viewBox", "0 0 640 " + wysokosc).style("width", "100%").style("max-width", "860px");

  // Nagłówki i tło zaznaczonych miesięcy. Kliknięcie przełącza miesiąc.
  for (let k = 0; k < 12; k++) {
    const zaznaczony = ust.miesiace.includes(k);
    if (zaznaczony) {
      svg.append("rect").attr("x", lewo + k * szer - 3).attr("y", 0).attr("width", szer).attr("height", wysokosc)
        .attr("rx", 4).style("fill", "var(--akcent-jasny)");
    }
    svg.append("text").attr("x", lewo + k * szer + 17).attr("y", 16).attr("text-anchor", "middle")
      .style("font-weight", zaznaczony ? "700" : "400")
      .style("cursor", "pointer")
      .text(SKROTY_MIESIECY[k])
      .on("click", function () { poKliknieciuMiesiaca(k); });
  }
  svg.append("text").attr("x", lewo + 12 * szer + 6).attr("y", 16).text("ile mies.");

  for (let i = 0; i < widoczne.length; i++) {
    const wiersz = widoczne[i];
    const gora = 26 + i * 24;
    svg.append("text").attr("x", 0).attr("y", gora + 15).text(wiersz.miasto.nazwa)
      .style("cursor", "pointer")
      .on("click", function () { poKliknieciuMiasta(wiersz.miasto.id); });
    svg.append("text").attr("x", lewo + 12 * szer + 20).attr("y", gora + 15).text(wiersz.ile);

    for (let k = 0; k < 12; k++) {
      const ocena = wiersz.oceny[k];
      const pole = svg.append("rect")
        .attr("x", lewo + k * szer).attr("y", gora).attr("width", 34).attr("height", 21).attr("rx", 3)
        .style("fill", ocena.status === "pasuje" ? "var(--pasuje)" : (ocena.status === "brak" ? "var(--brak-jasny)" : "var(--pole-puste)"))
        .style("cursor", "pointer");
      // Znak w polu, żeby status nie zależał tylko od koloru.
      if (ocena.status !== "odpada") {
        svg.append("text").attr("x", lewo + k * szer + 17).attr("y", gora + 15).attr("text-anchor", "middle")
          .style("fill", ocena.status === "pasuje" ? "var(--na-pasuje)" : "var(--tekst-na-brak)").style("pointer-events", "none")
          .text(ocena.status === "pasuje" ? "✓" : "?");
      }
      let opis = wiersz.miasto.nazwa + ", " + NAZWY_MIESIECY[k];
      if (ocena.status === "pasuje") {
        opis += "\npasuje";
      } else if (ocena.status === "brak") {
        opis += "\nnie da się sprawdzić, brak danych: " + ocena.braki.join(", ");
      } else {
        opis += "\n" + ocena.powody.join("\n");
      }
      dodajDymek(pole, opis + "\nKliknij, żeby zaznaczyć lub odznaczyć ten miesiąc.");
      pole.on("click", function () { poKliknieciuMiesiaca(k); });
    }
  }
}

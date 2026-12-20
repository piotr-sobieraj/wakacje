# Karta wkładu własnego

Projekt: Gdzie pojechać na wakacje? Interaktywny doradca podróży.

Pola oznaczone "do uzupełnienia" wpisuje sam autor. Karta ma zawierać tylko rzeczywiste informacje (pkt 12.3 wytycznych).

| Student | Odpowiedzialność / rezultat | Decyzja, test i dowód |
|---|---|---|
| **Piotr Sobieraj** | **Architektura projektu.** Pozyskanie i przygotowanie danych: `skrypty/` (kroki 1-6), `data.json`, `raw/`, `ZRODLA.md`, `data.md`, skill `.claude/skills/doradca-podrozy/SKILL.md` | **Decyzja:** jeden plik `data.json`, braki jako `null`, żadna liczba wpisana ręcznie ani z AI. **Test:** do uzupełnienia. **Dowód:** commity `0dfe44d` "Dane do projektu: doradca podróży" i `06cfdb0` "Readme" (2026-12-19) |
| **Wiktor Szczepanik** | **Projekt interfejsu.** `index.html`, `style.css`, `js/` (filtry, rekomendacja, mapa, wykresy), układ w krokach 1-2-3, karta rady, ciemny motyw i duży tekst | **Decyzje:** interfejs według wzorców z książki Tidwell i in. (tabela w `README.md`); słowne opisy wag zamiast liczb; tryb dużego tekstu dla persony emeryta; rezygnacja z atrakcji z powodu braków danych. **Test:** do uzupełnienia. **Dowód:** `AI_LOG.md` (sesja 2026-12-20), zrzuty: do uzupełnienia, commit: do zrobienia |
| **Kamil Trzepieciński** | **Testy.** Scenariusze z pkt 10: łączne filtry, brak wyników i reset; zmiana wag i synchronizacja widoków; brak wartości w kopii danych testowych; ręczne przeliczenie rankingu dla 2 miast | **Decyzja:** do uzupełnienia. **Test:** do uzupełnienia. **Dowód:** do uzupełnienia |

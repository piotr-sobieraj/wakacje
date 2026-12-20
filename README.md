# Gdzie pojechać na wakacje? Dane do interaktywnego doradcy podróży

Projekt zaliczeniowy z przedmiotu Metody wizualizacji danych (UŁ), temat 1. To repozytorium zawiera **przygotowane dane i ich dokumentację**. Jest tu też aplikacja dla wszystkich 46 miast, patrz niżej.

## Repozytorium

Kod i dane: https://github.com/piotr-sobieraj/wakacje

Pobranie: `git clone https://github.com/piotr-sobieraj/wakacje.git`, potem otwórz folder w VS Code i uruchom `index.html` przez Live Server (szczegóły w części "Aplikacja" niżej).

## Po co to jest

Na zajęciach zaliczeniowych mamy 180 minut na napisanie aplikacji w HTML, JavaScript i D3.js. Prowadzący wymaga, żeby dane były gotowe wcześniej: pobrane z wiarygodnych źródeł, uporządkowane w jednym pliku i opisane (skąd pochodzi każdy wskaźnik, z którego roku, jak został przeliczony). To repozytorium jest tym przygotowaniem. Pełne wytyczne prowadzącego są w `wymagania.md`.

Aplikacja ma być systemem wspomagania decyzji: użytkownik ustawia warunki (np. temperatura od 24 do 30°C, najwyżej 4 dni deszczowe, lot do 5 godzin), widzi, które miasta odpadają i dlaczego, a pozostałe porównuje na wykresach i mapie.

## Dla kogo jest aplikacja

Trzy persony, wszystkie wyjeżdżają z Polski:

1. Rodzina 4-osobowa: rodzice ok. 50 lat, dzieci 12 i 15 lat.
2. Para ok. 25 lat.
3. Emeryt-rencista 67 lat.

Decyzja, w której pomagamy: do którego miasta i w którym miesiącu pojechać.

## Co mamy

46 miast z 32 krajów: 30 w UE, 3 w Turcji i 13 dalekich kierunków (m.in. Dubaj, Bangkok, Tokio, Nowy Jork, Cancún). Punkt startu podróży to Warszawa.

| Grupa | Wskaźniki | Poziom | Stan |
|---|---|---|---|
| Klimat | średnia, maksymalna i minimalna temperatura, suma opadów, liczba dni deszczowych; dla każdego z 12 miesięcy, średnia z lat 2015-2024 | miasto | komplet |
| Podróż | odległość od Warszawy, szacowany czas lotu bezpośredniego | miasto | komplet |
| Ceny | indeks poziomu cen ogółem oraz w restauracjach i hotelach (UE = 100) | kraj | komplet dla Europy i Turcji; dalekie kierunki prawie bez danych |
| Bezpieczeństwo | poczucie bezpieczeństwa nocą, kradzieże i napaści według ankiety mieszkańców; zabójstwa, rozboje i kradzieże według policji | miasto i kraj | komplet dla Europy i Turcji; dalekie kierunki bez danych |
| Atrakcje | parki rozrywki i aquaparki w promieniu 50 km | miasto | pobrane dla 19 z 46 miast |

Pełna tabela wskaźników z jednostkami i latami jest w `data.md`.

## Skąd są dane

| Źródło | Co z niego bierzemy |
|---|---|
| Open-Meteo, Historical Weather API | pogoda dobowa 2015-2024 |
| Open-Meteo, Geocoding API | współrzędne miast |
| Eurostat (tec00120, prc_ppp_ind, crim_off_cat, ilc_mddw03) | ceny i przestępczość w krajach |
| Komisja Europejska, DG REGIO: badanie jakości życia w miastach 2023 | bezpieczeństwo w miastach według mieszkańców |
| OpenStreetMap przez Overpass API | parki rozrywki |
| Bank Światowy (jeszcze nie pobrane) | zabójstwa w krajach spoza Europy |

Zasada, której się trzymamy: **żadna liczba nie jest wpisana ręcznie ani wymyślona.** Każdą wartość z `data.json` da się odtworzyć z pliku w folderze `raw/` skryptem z folderu `skrypty/`. Skrypty powstały z pomocą AI, ale AI nie jest źródłem żadnej wartości. Jedyne dane wpisane ręcznie to lista miast w `miasta.json`. Gdy źródło nie ma danych, w `data.json` jest `null`, a nie zero.

## Co jest w repozytorium

| Plik lub folder | Co zawiera |
|---|---|
| `README.md` | ten plik |
| `wymagania.md` | wytyczne prowadzącego |
| `data.json` | **dane dla aplikacji**, jeden plik |
| `data_podglad.md` | te same dane jako tabele do przeczytania, od tego warto zacząć |
| `data.md` | tabela wskaźników, tabela źródeł z opisem każdej strony, stan danych, ograniczenia |
| `ZRODLA.md` | pełny wpis dla każdego wskaźnika: instytucja, zbiór, adres zapytania, rok, metodologia, licencja |
| `miasta.json` | lista miast wpisana ręcznie |
| `miejsca.csv`, `start.json` | współrzędne miast i punktu startu pobrane ze źródła |
| `raw/` | nietknięte pliki źródłowe, tak jak przyszły z API |
| `skrypty/` | kod pobierający i przeliczający, kroki 1-6 |
| `test.html` | prosta strona w D3, która wczytuje `data.json` i pokazuje tabelę oraz położenie miast |
| `.claude/skills/doradca-podrozy/SKILL.md` | instrukcja dla agenta AI (Claude), gdyby ktoś chciał z nim dalej pracować nad repozytorium |

## Jak zacząć

1. Przeczytaj `data_podglad.md`, żeby zobaczyć, jakie mamy liczby.
2. Otwórz folder w VS Code i uruchom `test.html` przez Live Server. Powinien pojawić się napis "Wczytano miast: 46" i tabela. Plik otwarty prosto z dysku nie zadziała, bo przeglądarka nie wczyta wtedy `data.json`.
3. Zajrzyj do `data.md`, rozdział "Ograniczenia", zanim zaczniesz wyciągać wnioski z danych.

## Jak wygląda data.json

Plik ma dwie części: `meta` (opis pól z jednostkami, założenia, punkt startu) i `miasta` (lista rekordów). Przykładowy rekord, skrócony do dwóch miesięcy:

```json
{
 "id": "malaga",
 "nazwa": "Malaga",
 "kraj": "Hiszpania",
 "kod_iso": "ES",
 "kod_eurostat": "ES",
 "lat": 36.72016,
 "lon": -4.42034,
 "odleglosc_km": 2630,
 "czas_lotu_h": 3.8,
 "ceny_ogol": 89,
 "ceny_ogol_rok": 2025,
 "ceny_rest_hot": 83.9,
 "ceny_rest_hot_rok": 2024,
 "bezp_noc": 79.4,
 "bezp_kradziez_ankieta": 15.3,
 "bezp_napasc_ankieta": 10.2,
 "bezp_ankieta_rok": 2023,
 "bezp_zabojstwa": 0.72,
 "bezp_zabojstwa_rok": 2024,
 "bezp_rozboje": 129.5,
 "bezp_rozboje_rok": 2024,
 "bezp_kradzieze": 450.9,
 "bezp_kradzieze_rok": 2024,
 "bezp_okolica": 13.6,
 "bezp_okolica_rok": 2023,
 "swiat_zabojstwa": null,
 "swiat_zabojstwa_rok": null,
 "parki_rozrywki": 4,
 "aquaparki": 47,
 "parki_znane": 0,
 "parki_znane_nazwy": [],
 "miesiace": [
  {
   "miesiac": 1,
   "temp_sr": 12.6,
   "temp_max": 16.6,
   "temp_min": 9.2,
   "opad_suma": 45.6,
   "dni_deszcz": 5.9
  },
  {
   "miesiac": 2,
   "temp_sr": 13.5,
   "temp_max": 17.4,
   "temp_min": 10.1,
   "opad_suma": 30.2,
   "dni_deszcz": 4.7
  },
  ... (razem 12 miesięcy)
 ]
}
```

Pola z końcówką `_rok` mówią, z którego roku jest wartość. W aplikacji wczytuje się to jednym poleceniem:

```js
d3.json("data.json").then(function (dane) {
  const miasta = dane.miasta;
  // np. temperatura maksymalna w lipcu w pierwszym mieście:
  console.log(miasta[0].nazwa, miasta[0].miesiace[6].temp_max);
});
```

## Jak odtworzyć albo uzupełnić dane

Potrzebny jest Node.js 18 lub nowszy, bez dodatkowych bibliotek. Polecenia uruchamia się w głównym folderze:

```
node skrypty/1_pobierz_wspolrzedne.js
node skrypty/2_pobierz_pogode.js
node skrypty/3_pobierz_eurostat.js
node skrypty/4_pobierz_bank_swiatowy.js
node skrypty/5_pobierz_parki.js
node skrypty/6_zbuduj_dane.js
```

Skrypty pobierające pomijają to, co już jest w `raw/`, więc można je uruchamiać wiele razy. Gdy serwer odrzuci zapytanie, skrypt kończy się błędem i wystarczy uruchomić go ponownie. Ostatni skrypt niczego nie pobiera, tylko buduje `data.json` i `data_podglad.md` z plików w `raw/` i wypisuje listę braków.

Żeby dodać miasto, dopisz wiersz w `miasta.json` i uruchom kroki 1, 2, 5 i 6.

## Co zostało do zrobienia

- [ ] Parki rozrywki dla pozostałych miast: uruchamiać krok 5, aż w `raw/parki/` będzie 46 plików, potem krok 6. Serwer OpenStreetMap bywa przeciążony.
- [ ] Bank Światowy: krok 4, potem krok 6. W dniu przygotowania danych API zwracało błąd.
- [ ] Ceny dla dalekich kierunków: nie mamy jeszcze źródła.
- [ ] Decyzja zespołu: czy dokładamy tłok turystyczny i miesięczne ceny noclegów z Eurostatu. Dziś od miesiąca zależy tylko pogoda.
- [ ] Plan interfejsu aplikacji: jakie filtry, jakie wykresy, jak pokazać odrzucone miasta i brak danych.
- [ ] Po każdej zmianie danych poprawić `data.md` i `ZRODLA.md`.

## Najważniejsze ograniczenia

- Ceny i statystyki policyjne dotyczą całego kraju, nie miasta.
- Ankieta o bezpieczeństwie opisuje mieszkańców, nie turystów, i obejmuje tylko miasta europejskie i tureckie.
- Czas lotu to szacunek ze wzoru (odległość / 800 km/h + 0,5 h), a nie dane z rozkładu lotów.
- Liczba parków rozrywki zależy od tego, jak dokładnie opisana jest mapa w danym kraju.
- Pogoda to średnie historyczne z modelu, nie prognoza.

Szczegóły są w `data.md` i `ZRODLA.md`.

## Źródła i licencje

- Dane pogodowe i współrzędne: [Open-Meteo.com](https://open-meteo.com/), licencja CC BY 4.0.
- Dane statystyczne: Eurostat, ponowne wykorzystanie dozwolone z podaniem źródła.
- Badanie jakości życia w miastach: Komisja Europejska, DG REGIO.
- Parki rozrywki: © autorzy OpenStreetMap, licencja ODbL.

## Aplikacja (MVP)

Otwórz folder w VS Code i uruchom `index.html` przez Live Server. Potrzebny jest internet, bo D3 wczytuje się z CDN.

Obejmuje wszystkie 46 miast, bez atrakcji. Dalekie kierunki nie mają danych o bezpieczeństwie, a większość także o cenach. Warunku bez danych nie da się sprawdzić, więc takie miasto ma status "brak danych" (żółty kwadrat na mapie, ? w kalendarzu), a nie jest odrzucane po cichu. Po zaznaczeniu "Dopuść miasta z brakami danych" wchodzą do rankingu z oceną z dostępnych kryteriów, oznaczone ⚠ i ustawione za miastami z pełną oceną, bo takie oceny nie są porównywalne. Jedna strona w trzech krokach: 1. kto jedzie (trzy osoby z gotowymi ustawieniami), 2. warunki (miesiące, progi, ważność kryteriów), 3. porównanie. W środku jest rada (najlepsze miasto i miesiąc z oceną), ranking, mapa, odrzucone z powodami i kalendarz miasto x miesiąc. Po odświeżeniu strony ustawienia wracają do domyślnych (persona Rodzina 2+2), żeby każdy pokaz zaczynał się tak samo. Przyciski w nagłówku włączają ciemny motyw i duży tekst (z myślą o personie emeryta); tylko ten wybór wyglądu przeglądarka pamięta.

Kod: `index.html`, `style.css`, `js/filtry.js` (osoby i warunki), `js/rekomendacja.js` (ocena i rada), `js/mapa.js`, `js/wykresy.js`, `js/dane.js` (stan i odświeżanie).

### Interfejs a zasady z książki

Układ oparto na wzorcach z: J. Tidwell, C. Brewer, A. Valencia, *Projektowanie interfejsów. Sprawdzone wzorce projektowe*, wyd. III, Helion 2021.

| Wzorzec (rozdział) | Jak go użyliśmy |
|---|---|
| Wskazane Punkty Startowe (3) | Trzy karty osób na górze strony jako pierwszy krok |
| Poprawne Wartości Domyślne (10) | Każda osoba ustawia miesiące, progi i wagi; na start porównujemy trzy najlepsze miasta |
| Pragnienie Natychmiastowej Satysfakcji (1) | Rada jest widoczna od razu, bez klikania i bez okna modalnego |
| Obszar Centralny, Hierarchia wizualna (4) | Karta rady jest największa i jedyna z mocną ramką; numerowane kroki 1-2-3 prowadzą wzrok |
| Dynamiczne Kwerendy (9) | Suwaki i miesiące po lewej, każda zmiana od razu przelicza wszystkie widoki |
| Odwlekanie Decyzji (1), Zwijane Panele (4) | Wagi kryteriów i lista odrzuconych są schowane, dopóki ktoś ich nie otworzy |
| Bezpieczna Eksploracja (1) | Przycisk „Przywróć ustawienia” po każdej zmianie; nic nie da się zepsuć |
| Podświetlanie Danych, Rozrysowywanie Danych (9) | Najechanie na miasto w tabeli podświetla je na mapie i wykresach, reszta blednie |
| Chmurki Informacyjne (9) | Dymki z wartościami na mapie, wykresach i w kalendarzu |
| Wykres Panelowy (9) | Kalendarz miasto x miesiąc pokazuje sezonowość wszystkich miast naraz |
| Wskazówki (10), Satisficing (1) | Krótki opis pod każdym suwakiem, np. co znaczy 100 w indeksie cen |
| Kolor (5) | Jeden mocny kolor akcentu; zieleń i czerwień zawsze z numerem, ✓ albo ✕, bo część osób nie rozróżnia tych barw |
| Zakładki (4) | Zrezygnowaliśmy z nich: mapę, ranking i porównanie trzeba oglądać razem, a zakładki ukrywały jedno przed drugim |

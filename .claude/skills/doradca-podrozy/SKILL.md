---
name: doradca-podrozy
description: Use when working on Piotr's university project "Gdzie pojechać na wakacje? Interaktywny doradca podróży" (Metody wizualizacji danych, UŁ) - the data pipeline, sources, rules, current state and open tasks in this repo.
---

# Doradca podróży - dane i zasady pracy

Projekt zaliczeniowy z przedmiotu Metody wizualizacji danych (UŁ), praca zespołowa. Temat: system wspomagania decyzji, który pomaga wybrać miasto i miesiąc wyjazdu. Pełne wytyczne prowadzącego są w `wymagania.md` - przeczytaj je przed pierwszą zmianą.

Etap obecny to **przygotowanie danych**. Aplikację (HTML + JavaScript + D3.js) zespół pisze dopiero na 180-minutowych zajęciach zaliczeniowych; szczegółowe wytyczne techniczne i kryteria oceny prowadzący poda osobno. Nie buduj aplikacji na wyrost, dopóki Piotr o to nie poprosi.

## Najpierw przeczytaj

1. `wymagania.md` - wytyczne prowadzącego (9 punktów o danych, zasada wiarygodności).
2. `data.md` - odbiorcy, tabela wskaźników, tabela źródeł, rozdział "Stan danych", ograniczenia.
3. `ZRODLA.md` - pełny wpis dla każdego wskaźnika (instytucja, zbiór, adres zapytania, metodologia).
4. `data_podglad.md` - aktualne wartości w tabelach.

## Zasady twarde (z wytycznych prowadzącego)

- **Żadna liczba nie pochodzi od AI.** Każda wartość w `data.json` musi dać się odtworzyć z pliku w `raw/` skryptem z `skrypty/`. Nie wpisuj wartości z pamięci, z wyszukiwarki ani z artykułów.
- **`raw/` jest nietykalny.** Zapisuj tam odpowiedzi źródeł bez zmian. Nigdy nie wkładaj tam plików próbnych ani testowych; testy na danych sztucznych rób w kopii projektu poza repozytorium.
- **Brak danych to `null`, nigdy zero** i nigdy wartość zastępcza. Nie dopasowuj na siłę danych z innych lat, definicji lub poziomów administracyjnych; rok danych zapisuj obok wartości (`<pole>_rok`).
- **Każdy wskaźnik ma wpis w `ZRODLA.md`** według wzoru prowadzącego: instytucja, tytuł zbioru, bezpośredni adres lub endpoint, rok danych, data pobrania, jednostka, zakres geograficzny, definicja, ograniczenia.
- **Przeliczenia są jawne.** Wzór, założenia i dane wejściowe zapisz w `ZRODLA.md`. Założenia własne zespołu (np. prędkość lotu, promień 50 km) nazywaj wprost założeniami.
- **Źródła pierwotne.** Urzędy statystyczne, instytucje publiczne, udokumentowane API. Podawaj konkretną tabelę lub zapytanie, nie stronę główną.

## Ustalenia z Piotrem

- Odbiorcy: dwie persony z UE, wyjeżdżające z Polski: rodzina 2+2 (rodzice ok. 50 lat, dzieci 12 i 15 lat) oraz para ok. 25 lat.
- Jednostka: miasto. 46 miast: 30 w UE, 3 w Turcji, 13 dalekich kierunków. Lista w `miasta.json`.
- Punkt startu podróży: Warszawa.
- Grupy wskaźników, o które prosił: średnia temperatura, opady, "jak drogo", bezpieczeństwo, czas podróży, parki rozrywki.
- Do decyzji Piotra (pytaj, nie dodawaj sam): tłok turystyczny (Eurostat `tour_occ_nin2m`) i miesięczne ceny noclegów (Eurostat `prc_hicp_midx`). Od miesiąca zależy dziś tylko klimat.

## Struktura repozytorium

| Ścieżka | Rola |
|---|---|
| `miasta.json` | jedyne dane wpisane ręcznie: lista miast, polskie nazwy, `kod_iso`, `kod_eurostat` (Grecja = `EL`), `kod_badania` (numer miasta w ankiecie Komisji albo `null`) |
| `miejsca.csv`, `start.json` | wynik kroku 1: współrzędne miast i punktu startu |
| `raw/geokodowanie/`, `raw/pogoda/`, `raw/eurostat/`, `raw/dgregio/`, `raw/parki/`, `raw/bank_swiatowy/` | nietknięte pliki źródłowe |
| `skrypty/` | pipeline, kroki 1-6 |
| `data.json` | wynik dla aplikacji: `meta` (opis pól, założenia, start) i `miasta[]`, każde z polami rocznymi i tablicą `miesiace[12]` |
| `data_podglad.md` | generowany automatycznie, nie edytować ręcznie |
| `data.md`, `ZRODLA.md` | dokumentacja pisana ręcznie, aktualizować po każdej zmianie danych |
| `test.html` | sprawdzenie odczytu `data.json` w D3 (uruchamiać przez Live Server) |

## Pipeline

Uruchamiać z głównego folderu, Node.js 18 lub nowszy, bez zewnętrznych bibliotek:

```
node skrypty/1_pobierz_wspolrzedne.js     # Open-Meteo Geocoding -> miejsca.csv, start.json
node skrypty/2_pobierz_pogode.js          # Open-Meteo Historical Weather, 2015-2024, dobowe
node skrypty/3_pobierz_eurostat.js        # tec00120, prc_ppp_ind, crim_off_cat, ilc_mddw03 + plik xlsx ankiety
node skrypty/4_pobierz_bank_swiatowy.js   # VC.IHR.PSRC.P5
node skrypty/5_pobierz_parki.js           # Overpass API, parki rozrywki i aquaparki w promieniu 50 km
python3 skrypty/xlsx_na_tsv.py            # tylko gdy zmieni się xlsx ankiety (wymaga openpyxl)
node skrypty/6_zbuduj_dane.js             # raw/ -> data.json + data_podglad.md, wypisuje braki
```

Skrypty pobierające są wznawialne: pomijają pliki, które już są w `raw/` (Eurostat pobiera się zawsze). Przy błędzie serwera skrypt kończy się wyjątkiem i trzeba go uruchomić ponownie. Krok 6 niczego nie pobiera; czego nie ma w `raw/`, dostaje `null`.

## Otwarte zadania

1. **Parki rozrywki.** Sprawdź `ls raw/parki | wc -l` - ma być 46. Jeśli jest mniej, uruchamiaj krok 5, aż skończy, potem krok 6. Po zakończeniu popraw w `data.md` status Z11 z "pobieranie w toku" na "pobrane" i tabelę "Stan danych".
2. **Bank Światowy.** 2026-12-19 endpoint danych zwracał 502 (metadane wskaźnika działały). Uruchom krok 4, potem krok 6. Ścieżka odczytu w kroku 6 jest przetestowana tylko na danych próbnych, więc po pierwszym prawdziwym pobraniu sprawdź kilka wartości ręcznie z pliku raw. Uzupełnij wpis Z10 w `ZRODLA.md` (rok danych, data pobrania) i statusy w `data.md`.
3. **Ceny dla dalekich kierunków.** Brak źródła. Wskaźnik Banku Światowego `PA.NUS.PPPC.RF` jest w archiwum ("WDI Database Archives"), więc go nie używaj. Kandydat do sprawdzenia: `PA.NUS.PPPC` (parytet siły nabywczej) podzielony przez `PA.NUS.FCRF` (kurs walutowy) jako relacja poziomu cen względem USA. Zanim wdrożysz, potwierdź kody i pokrycie w API i uzgodnij z Piotrem, bo to inna metodologia niż indeks Eurostatu.
4. **Decyzja o tłoku turystycznym i miesięcznych cenach noclegów** - zapytaj Piotra.
5. **Plan interfejsu** (opcjonalnie przed zajęciami): filtry MIN/MAX, lista odrzuconych miast z powodem, obsługa `null` ("brak danych" zamiast cichego odrzucenia).

## Jak dodać miasto

1. Dopisz wiersz w `miasta.json` (jedno miasto w jednej linii). `szukaj` to angielska nazwa dla geokodera, `kod_badania` to numer z nagłówka arkusza ankiety (np. `2603` dla "2603 Málaga") albo `null`.
2. Uruchom kroki 1, 2, 5, 6. Sprawdź w logu kroku 1, czy geokoder trafił we właściwe miasto i kraj.
3. Popraw liczby miast i krajów w `data.md` i `ZRODLA.md`.

Nazwy w `miasta.json` nie mogą zawierać przecinków, bo `miejsca.csv` jest czytany przez proste `split(",")`.

## Jak dodać wskaźnik

1. Skrypt pobierający zapisuje surową odpowiedź do nowego podfolderu `raw/`.
2. W kroku 6: odczyt z raw, pole w rekordzie miasta, wpis w `meta.pola`, kolumna w podglądzie.
3. Wiersz w tabeli wskaźników i w tabeli źródeł w `data.md` (z kolumną "Do czego służy i co zawiera"), pełny wpis w `ZRODLA.md`.
4. Niezależna kontrola: policz kilka wartości drugi raz inną metodą wprost z raw.

## Pułapki, które już wyszły

- **Sieć w piaskownicy.** W środowisku z listą dozwolonych domen potrzebne są: `archive-api.open-meteo.com`, `geocoding-api.open-meteo.com`, `ec.europa.eu`, `overpass-api.de`, `api.worldbank.org`. Gdy ruch idzie przez proxy HTTP, `fetch` w Node wymaga zmiennej `NODE_USE_ENV_PROXY=1`. Na zwykłym komputerze wystarczy `node ...`.
- **Open-Meteo.** Po kilku dużych zapytaniach zdarza się "fetch failed" (timeout połączenia). Wystarczy ponowić. Przerwa 8 s między miastami; limity darmowego API: 600 zapytań na minutę, 5000 na godzinę, 10000 na dobę, liczone z wagą zależną od liczby dni i zmiennych.
- **Overpass.** Bez nagłówka `User-Agent` zwraca 406. Przy przeciążeniu zwraca 502; przy przerwie krótszej niż ok. 15 s odrzuca co drugie zapytanie.
- **Eurostat.** Grecja ma kod `EL`, nie `GR`. Format JSON-stat: indeks wartości liczy się z pozycji w wymiarach (funkcja `wartoscEurostat` w kroku 6), a `value` jest obiektem z kluczami tekstowymi. Zbiór `tour_occ_ninc` nie ma wymiaru `geo`, więc filtr `geo=` kończy się błędem 400.
- **Ankieta Komisji (xlsx).** Nazwy miast są w drugim wierszu arkusza od piątej kolumny. Dla pytania Q2_3 bierzemy wiersz `TB_Q2_3` z odpowiedzią `1 Top2`; dla Q8 i Q9 odpowiedź `1 Yes`. Wartości są ułamkami.
- **Usuwanie plików** w podłączonym folderze bywa zablokowane. Nie planuj kroków, które wymagają `rm`.
- **Liczby w dokumentacji.** Po każdej zmianie listy miast policz miasta i kraje skryptem, nie w pamięci.

## Styl pracy z Piotrem

- Po polsku, na "ty", krótko. Bez słowa "dokładnie" w roli potwierdzenia; bez "--" i "—", tylko zwykła kreska.
- Kod prosty i naiwny: zwykłe pętle, jedna rzecz na linię, polskie nazwy i numerowane komentarze, bez sprytnych skrótów. Piotr musi umieć wytłumaczyć każdą linię na obronie.
- Przy większej zmianie najpierw krótki plan, potem kod. Pomysły spoza wymagań nazywaj dodatkiem i pytaj o zgodę.
- Mów wprost, co nie zostało sprawdzone albo się nie udało.

## Kontrola po każdej zmianie danych

1. `node skrypty/6_zbuduj_dane.js` i przegląd wypisanych braków: czy każdy brak ma wyjaśnienie.
2. Wyrywkowe przeliczenie kilku wartości niezależną metodą z `raw/`.
3. `test.html` przez Live Server: komunikat "Wczytano miast: N" i sensowna tabela.
4. `data.md` i `ZRODLA.md` zgodne ze stanem faktycznym (liczby miast, statusy, lata danych).

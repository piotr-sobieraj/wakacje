# Dane do projektu "Gdzie pojechać na wakacje? Interaktywny doradca podróży"

Stan na 2026-12-19. Wartości są w `data.json`, a tabele do szybkiego obejrzenia w `data_podglad.md`. Co jest gotowe, a co jeszcze nie, opisuje rozdział "Stan danych" poniżej.

## Odbiorcy i ich decyzje

Trzy persony, obie to mieszkańcy UE, wyjeżdżający z Polski:

1. **Rodzina 4-osobowa**: rodzice ok. 50 lat, dzieci 12 i 15 lat.
2. **Para ok. 25 lat** (chłopak i dziewczyna).
3. **Emeryt-rencista** (mężczyzna).

Decyzja: do którego miasta i w którym miesiącu pojechać. Aplikacja ma pozwolić ustawić progi MIN/MAX (temperatura w dzień, liczba dni deszczowych, poziom cen, poczucie bezpieczeństwa, czas podróży, parki rozrywki), odrzucić miasta, które ich nie spełniają, i porównać pozostałe.

Jednostka porównania: miasto. Mamy 46 miast z 32 krajów (lista w `miejsca.csv`):

- 30 miast w 20 krajach UE,
- 3 miasta w Turcji,
- 13 dalekich kierunków: Dubaj, Hurghada, Marrakesz, Zanzibar, Bangkok, Phuket, Denpasar (Bali), Male, Tokio, Nowy Jork, Orlando, Cancún, Punta Cana.

Punkt startu podróży: Warszawa (plik `start.json`).

## Stan danych

| Grupa | Miasta w UE i Turcji (33) | Dalekie kierunki (13) |
|---|---|---|
| Klimat (5 wskaźników, 12 miesięcy) | komplet | komplet |
| Odległość i szacowany czas lotu z Warszawy | komplet | komplet |
| Ceny (Eurostat) | komplet | tylko indeks ogólny dla Japonii i USA, reszta brak |
| Bezpieczeństwo (Eurostat, ankieta Komisji) | komplet | brak, te źródła nie obejmują krajów spoza Europy |
| Zabójstwa według Banku Światowego | jeszcze nie pobrane | jeszcze nie pobrane |
| Parki rozrywki (OpenStreetMap) | pobrane dla części miast (razem 19 z 46), reszta brak | jeszcze nie pobrane |

Do zrobienia:

- **Bank Światowy.** Skrypt `skrypty/4_pobierz_bank_swiatowy.js` jest gotowy, ale 2026-12-19 API Banku Światowego zwracało błąd 502 dla zapytań o dane. Trzeba uruchomić skrypt ponownie i przebudować dane.
- **Parki rozrywki.** Serwer Overpass był przeciążony i odrzucał większość zapytań. Skrypt `skrypty/5_pobierz_parki.js` pomija miasta, które już mają plik w `raw/parki/`, więc wystarczy go uruchamiać, aż pobierze wszystkie 46.
- **Ceny dla dalekich kierunków.** Nie mamy jeszcze źródła. Do sprawdzenia w Banku Światowym: parytet siły nabywczej podzielony przez kurs walutowy.

## Tabela wskaźników

| Id w data.json | Grupa | Wskaźnik | Jednostka | Poziom | Czas | Źródło |
|---|---|---|---|---|---|---|
| temp_sr | Klimat | Średnia temperatura powietrza | °C | miasto | 12 miesięcy, średnia z lat 2015-2024 | Z1 |
| temp_max | Klimat | Średnia temperatura maksymalna w dzień | °C | miasto | 12 miesięcy, średnia z lat 2015-2024 | Z1 |
| temp_min | Klimat | Średnia temperatura minimalna w nocy | °C | miasto | 12 miesięcy, średnia z lat 2015-2024 | Z1 |
| opad_suma | Klimat | Suma opadów w miesiącu | mm | miasto | 12 miesięcy, średnia z lat 2015-2024 | Z1 |
| dni_deszcz | Klimat | Liczba dni z opadem co najmniej 1 mm | dni | miasto | 12 miesięcy, średnia z lat 2015-2024 | Z1 |
| odleglosc_km | Podróż | Odległość w linii prostej od Warszawy | km | miasto | - | obliczenie ze współrzędnych (Z2) |
| czas_lotu_h | Podróż | Szacowany czas lotu bezpośredniego z Warszawy | h | miasto | - | obliczenie: odległość / 800 km/h + 0,5 h |
| ceny_ogol | Ceny | Indeks poziomu cen konsumpcyjnych | UE27 = 100 | kraj | 2025 | Z3 |
| ceny_rest_hot | Ceny | Indeks poziomu cen: restauracje i hotele | UE27 = 100 | kraj | 2024 | Z4 |
| bezp_noc | Bezpieczeństwo | Mieszkańcy, którzy czują się bezpiecznie, idąc samotnie nocą po mieście | % | miasto | 2023 | Z7 |
| bezp_kradziez_ankieta | Bezpieczeństwo | Mieszkańcy, którym w ostatnich 12 miesiącach skradziono pieniądze lub mienie w mieście | % | miasto | 2023 | Z7 |
| bezp_napasc_ankieta | Bezpieczeństwo | Mieszkańcy, którzy w ostatnich 12 miesiącach zostali napadnięci lub obrabowani w mieście | % | miasto | 2023 | Z7 |
| bezp_zabojstwa | Bezpieczeństwo | Zabójstwa zarejestrowane przez policję | na 100 tys. mieszkańców | kraj | 2024 | Z5 |
| bezp_rozboje | Bezpieczeństwo | Rozboje zarejestrowane przez policję | na 100 tys. mieszkańców | kraj | 2024 | Z5 |
| bezp_kradzieze | Bezpieczeństwo | Kradzieże zarejestrowane przez policję | na 100 tys. mieszkańców | kraj | 2024 | Z5 |
| bezp_okolica | Bezpieczeństwo | Ludność zgłaszająca przestępczość, przemoc lub wandalizm w okolicy | % | kraj | 2023 | Z6 |
| swiat_zabojstwa | Bezpieczeństwo | Zabójstwa według Banku Światowego (kraje całego świata) | na 100 tys. mieszkańców | kraj | najnowszy rok | Z10, jeszcze nie pobrane |
| parki_rozrywki | Atrakcje | Parki rozrywki w promieniu 50 km od centrum | liczba obiektów | miasto | stan mapy z dnia pobrania | Z11 |
| parki_znane | Atrakcje | Parki rozrywki w promieniu 50 km, które mają odnośnik do Wikidanych lub Wikipedii | liczba obiektów | miasto | stan mapy z dnia pobrania | Z11 |
| aquaparki | Atrakcje | Aquaparki w promieniu 50 km od centrum | liczba obiektów | miasto | stan mapy z dnia pobrania | Z11 |
| lat, lon | Klucze | Współrzędne geograficzne miasta | stopnie | miasto | - | Z2 |

W `data.json` jest też pole `parki_znane_nazwy` z nazwami znanych parków. Sposób przeliczenia każdego wskaźnika jest opisany w `ZRODLA.md`.

## Tabela źródeł i linków

| Nr | Instytucja | Strona | Do czego służy i co zawiera | Co z niej bierzemy | Stan |
|---|---|---|---|---|---|
| Z1 | Open-Meteo | https://open-meteo.com/en/docs/historical-weather-api | Darmowe API z historyczną pogodą dla dowolnego punktu na Ziemi od 1940 roku. Dane pochodzą z reanalizy, czyli modelu odtwarzającego pogodę z pomiarów. Oferuje wartości godzinowe i dobowe: temperaturę, opady, wiatr, usłonecznienie, zachmurzenie i inne. To nie jest prognoza. | Dobowe temperatury (średnia, maks., min.) i sumy opadów z lat 2015-2024 dla 46 miast | pobrane |
| Z2 | Open-Meteo | https://open-meteo.com/en/docs/geocoding-api | API do wyszukiwania miejscowości po nazwie. Zwraca współrzędne, kraj, wysokość, strefę czasową, liczbę ludności i identyfikator w bazie GeoNames. | Szerokość i długość geograficzną miast i punktu startu | pobrane |
| Z3 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/tec00120 | Tabela porównująca poziom cen konsumpcyjnych między krajami, gdzie średnia UE = 100. Pokazuje, czy za ten sam koszyk zapłacimy w danym kraju więcej, czy mniej niż średnio w UE. Dane roczne. Obejmuje kraje Europy oraz Japonię i USA. To nie jest cennik hoteli ani koszt wyjazdu. | Indeks dla krajów naszych miast, rok 2025 | pobrane |
| Z4 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/prc_ppp_ind | Rozszerzona wersja Z3: indeksy poziomu cen w podziale na 61 kategorii wydatków (żywność, transport, rekreacja, restauracje i hotele itd.) oraz parytety siły nabywczej. Dane roczne dla krajów Europy. | Indeks w kategorii "Restauracje i hotele", rok 2024 | pobrane |
| Z5 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/crim_off_cat | Liczba przestępstw zarejestrowanych przez policję w krajach Europy, w podziale na 25 kategorii (zabójstwa, rozboje, kradzieże, włamania, przestępstwa narkotykowe i inne), w liczbach bezwzględnych i na 100 tys. mieszkańców. Dane roczne. | Zabójstwa, rozboje i kradzieże na 100 tys. mieszkańców, rok 2024 | pobrane |
| Z6 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/ilc_mddw03 | Wynik badania warunków życia EU-SILC: jaki odsetek ludności zgłasza, że w jej okolicy jest problem przestępczości, przemocy lub wandalizmu. W podziale na typ gospodarstwa domowego i zagrożenie ubóstwem. Dane dla krajów Europy. | Odsetek dla ogółu ludności, rok 2023 | pobrane |
| Z7 | Komisja Europejska, DG REGIO | https://ec.europa.eu/regional_policy/information-sources/maps/quality-of-life_en | Strona badania ankietowego jakości życia w 83 miastach europejskich (2023, ponad 71 tys. wywiadów). Zawiera raport, mapy, wykresy i plik Excel z wynikami dla każdego miasta: zadowolenie z transportu, zdrowia, czystości, pracy, mieszkań oraz pytania o bezpieczeństwo. | Trzy pytania o bezpieczeństwo dla 33 miast | pobrane |
| Z10 | Bank Światowy | https://datahelpdesk.worldbank.org/knowledgebase/articles/889392 | Instrukcja do API ze wskaźnikami rozwoju dla wszystkich krajów świata (gospodarka, ludność, zdrowie, bezpieczeństwo i inne), szeregi roczne. | Wskaźnik VC.IHR.PSRC.P5: zabójstwa na 100 tys. mieszkańców | jeszcze nie pobrane (błąd 502 po stronie API) |
| Z11 | OpenStreetMap | https://wiki.openstreetmap.org/wiki/Overpass_API | Opis Overpass API, czyli wyszukiwarki obiektów na mapie OpenStreetMap tworzonej przez wolontariuszy. Pozwala zapytać np. o wszystkie muzea, plaże czy parki rozrywki w zadanej odległości od punktu. Pokrycie mapy jest nierówne. | Parki rozrywki (`tourism=theme_park`) i aquaparki (`leisure=water_park`) w promieniu 50 km | pobrane dla 19 z 46 miast |
| - | Eurostat | https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction | Instrukcja do API Eurostatu: jak zbudować adres zapytania, jak filtrować kraje i lata, w jakim formacie przychodzą dane (JSON-stat). | Sposób pobierania Z3-Z6 | - |

Pełne adresy zapytań do API (z filtrami) są w `ZRODLA.md` i w skryptach.

### Źródła sprawdzone, ale na razie niewykorzystane (do decyzji)

| Nr | Instytucja | Strona | Do czego służy i co zawiera | Co moglibyśmy wziąć |
|---|---|---|---|---|
| Z8 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/tour_occ_nin2m | Liczba noclegów w hotelach, na kempingach i w innych obiektach turystycznych, osobno dla każdego miesiąca i regionu NUTS 2, od 2020 roku. Także w przeliczeniu na 1000 mieszkańców i jako udział miesiąca w roku. | Tłok turystyczny w regionie miasta w danym miesiącu (tylko Europa) |
| Z9 | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/prc_hicp_midx | Miesięczny indeks cen konsumpcyjnych HICP dla krajów, w podziale na kilkaset kategorii towarów i usług. Pokazuje, jak ceny zmieniają się z miesiąca na miesiąc. | Sezonowość cen noclegów w kraju (tylko Europa) |
| - | Eurostat | https://ec.europa.eu/eurostat/databrowser/product/view/tour_occ_ninc?lang=en | Noclegi w wybranych miastach (zbiór z wytycznych prowadzącego). | Do sprawdzenia, które z naszych miast obejmuje |

## Ograniczenia, które trzeba znać

- Dalekie kierunki nie mają danych o cenach i bezpieczeństwie z Eurostatu ani z ankiety Komisji. W aplikacji filtr po tych wskaźnikach musi umieć pokazać "brak danych", a nie odrzucać po cichu.
- Czas lotu to szacunek ze wzoru, a nie dane z rozkładu lotów. Zakłada lot bezpośredni po najkrótszej drodze i nie mówi, czy takie połączenie istnieje. Dla Krakowa i Gdańska nie ma praktycznego sensu.
- Liczba parków rozrywki zależy od tego, jak dokładnie wolontariusze opisali mapę w danym kraju. Mały lunapark liczy się tak samo jak Disneyland, dlatego osobno liczymy parki "znane".
- Ceny (Z3, Z4) są na poziomie kraju, a nie miasta. Miasta z jednego kraju (np. cztery włoskie) mają więc ten sam indeks. To nie jest cennik hoteli ani koszt wyjazdu.
- Przestępczość (Z5) to czyny zarejestrowane przez policję, także na poziomie kraju. Kraje różnią się zasadami liczenia i skłonnością do zgłaszania, więc najbezpieczniej porównywać zabójstwa.
- Wskaźniki z ankiety (Z7) opisują odczucia i doświadczenia mieszkańców, a nie turystów. Próba to ok. 850 osób na miasto, więc różnice rzędu 2-3 punktów procentowych nie są istotne.
- Dane pogodowe (Z1) pochodzą z reanalizy (model w siatce), a nie z pomiarów jednej stacji. To średnie historyczne, nie prognoza.
- Od miesiąca zależy tylko klimat. Pozostałe wskaźniki są roczne lub stałe.
- Lata danych różnią się między wskaźnikami (2023, 2024, 2025). Rok jest zapisany w `data.json` obok każdej wartości.
- Brak danych zapisujemy jako `null`, nigdy jako zero.

## Pliki w folderze

| Plik | Co zawiera |
|---|---|
| `README.md` | opis projektu dla zespołu: po co to jest, co mamy, jak zacząć, co zostało |
| `wymagania.md` | wytyczne prowadzącego |
| `data.md` | ten plik: wskaźniki, źródła, stan, ograniczenia |
| `ZRODLA.md` | pełny wpis dla każdego wskaźnika według wzoru prowadzącego |
| `data.json` | jednolity zestaw danych dla aplikacji |
| `data_podglad.md` | te same dane jako tabele do przeczytania |
| `miasta.json` | lista miast wpisana ręcznie (nazwa, kraj, kody) |
| `miejsca.csv` | lista miast ze współrzędnymi pobranymi z Z2 |
| `start.json` | punkt startu podróży (Warszawa) ze współrzędnymi z Z2 |
| `raw/` | nietknięte pliki źródłowe: `pogoda/`, `geokodowanie/`, `eurostat/`, `dgregio/`, `parki/`, `bank_swiatowy/` |
| `skrypty/` | kod pobierający i przeliczający |
| `test.html` | strona sprawdzająca odczyt `data.json` w D3 |

## Jak odtworzyć dane

Potrzebny jest Node.js w wersji 18 lub nowszej. Polecenia uruchamia się w głównym folderze projektu:

```
node skrypty/1_pobierz_wspolrzedne.js
node skrypty/2_pobierz_pogode.js
node skrypty/3_pobierz_eurostat.js
node skrypty/4_pobierz_bank_swiatowy.js
node skrypty/5_pobierz_parki.js
python3 skrypty/xlsx_na_tsv.py
node skrypty/6_zbuduj_dane.js
```

Skrypty pobierające pomijają pliki, które już są w `raw/` (wyjątek: Eurostat pobiera się zawsze od nowa). Gdy serwer odrzuci zapytanie, skrypt kończy się błędem i wystarczy uruchomić go ponownie. Krok z Pythonem jest potrzebny tylko wtedy, gdy zmieni się plik Excel z badania; jego wynik (`raw/dgregio/arkusz_dane.tsv`) jest już w folderze. Żeby tylko przeliczyć dane z istniejących plików, wystarczy ostatnie polecenie: czego nie ma w `raw/`, to dostanie `null`.

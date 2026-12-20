# ŹRÓDŁA - pochodzenie każdego wskaźnika

Data pobrania wszystkich danych: **2026-12-19**. Zakres geograficzny: 46 miast w 32 krajach: 30 miast w UE, 3 w Turcji i 13 dalekich kierunków (lista w `miejsca.csv`). Parki rozrywki (Z11) i dane Banku Światowego (Z10) nie są jeszcze kompletne, patrz `data.md`, rozdział "Stan danych".
Pliki źródłowe leżą w folderze `raw/` w postaci, w jakiej przyszły ze źródła. Przeliczenia wykonuje `skrypty/6_zbuduj_dane.js`.

## Z1. Klimat: temp_sr, temp_max, temp_min, opad_suma, dni_deszcz

| Pole | Wpis |
|---|---|
| Wskaźniki | Średnia temperatura powietrza [°C]; średnia temperatura maksymalna w dzień [°C]; średnia temperatura minimalna w nocy [°C]; suma opadów w miesiącu [mm]; liczba dni z opadem co najmniej 1 mm [dni] |
| Odbiorca / obszar | 46 miast, wartości dla każdego z 12 miesięcy |
| Instytucja / dostawca | Open-Meteo, Historical Weather API (dane historyczne oparte na reanalizie) |
| Dane i okres | Wartości dobowe od 2015-01-01 do 2024-12-31 (3653 dni na miasto), zmienne `temperature_2m_mean`, `temperature_2m_max`, `temperature_2m_min`, `precipitation_sum` |
| Adres źródła | Opis: https://open-meteo.com/en/docs/historical-weather-api |
| Endpoint API | `https://archive-api.open-meteo.com/v1/archive?latitude=<lat>&longitude=<lon>&start_date=2015-01-01&end_date=2024-12-31&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto` |
| Pliki źródłowe | `raw/pogoda/<id_miasta>.json` (46 plików) |
| Metodologia | Temperatury: dla każdego roku i miesiąca średnia z wartości dobowych, potem średnia z 10 lat. Opady: dla każdego roku i miesiąca suma dobowych opadów, potem średnia z 10 lat. Dni deszczowe: dla każdego roku i miesiąca liczba dni z opadem >= 1,0 mm, potem średnia z 10 lat. Wynik zaokrąglony do 0,1. |
| Definicje | Temperatura na wysokości 2 m. Doba liczona w czasie lokalnym miasta (`timezone=auto`). Opad to suma deszczu i śniegu w przeliczeniu na wodę. |
| Metadane i ograniczenia | Licencja CC BY 4.0, wymagane podanie źródła (Open-Meteo.com); darmowe API tylko do użytku niekomercyjnego. Dane pochodzą z modelu w siatce: API zwraca wartości dla najbliższego węzła siatki, jego współrzędne i wysokość są zapisane w pliku raw. To nie są pomiary ze stacji i nie jest to prognoza. Braków w pobranych danych nie było. |

## Z2. Współrzędne miast: lat, lon

| Pole | Wpis |
|---|---|
| Wskaźnik | Szerokość i długość geograficzna miasta oraz punktu startu podróży (Warszawa) [stopnie dziesiętne] |
| Instytucja / dostawca | Open-Meteo, Geocoding API (na podstawie bazy GeoNames) |
| Adres źródła | Opis: https://open-meteo.com/en/docs/geocoding-api |
| Endpoint API | `https://geocoding-api.open-meteo.com/v1/search?name=<nazwa>&count=10&language=en&format=json` |
| Pliki źródłowe | `raw/geokodowanie/<id_miasta>.json` |
| Metodologia | Z listy wyników brany jest pierwszy, który leży w kraju wpisanym w `miasta.json`. Identyfikator GeoNames wybranego wyniku jest zapisany w `miejsca.csv`, a dla punktu startu w `start.json`. |
| Metadane i ograniczenia | Licencja CC BY 4.0. Współrzędne oznaczają punkt w centrum miasta. |

## Z3. Ceny: ceny_ogol

| Pole | Wpis |
|---|---|
| Wskaźnik | Indeks poziomu cen konsumpcyjnych gospodarstw domowych [UE27 = 100] |
| Odbiorca / obszar | 21 krajów Europy, w których leżą nasze miasta, oraz Japonia i USA (zbiór je obejmuje); pozostałe dalekie kierunki mają brak danych |
| Instytucja | Eurostat, urząd statystyczny Unii Europejskiej |
| Zbiór | tec00120 "Price level indices"; wymiary: `PLI_EU27_2020`, kategoria `E011` (Household final consumption expenditure) |
| Dane i okres | Dane roczne, użyty najnowszy rok z wartością dla danego kraju (2025 dla wszystkich 21 krajów Europy); stan zbioru z 2026-12-17 |
| Adres źródła | https://ec.europa.eu/eurostat/databrowser/product/view/tec00120 |
| Endpoint API | `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tec00120?format=JSON&lang=en&sinceTimePeriod=2015` |
| Plik źródłowy | `raw/eurostat/tec00120.json` |
| Metodologia | Bez przeliczeń. Dla kraju brany jest najnowszy rok z wartością; rok zapisany w polu `ceny_ogol_rok`. |
| Metadane i ograniczenia | Ponowne wykorzystanie dozwolone pod warunkiem podania źródła (Eurostat, CC BY 4.0). Wartość dotyczy całego kraju, więc miasta z jednego kraju mają ten sam indeks. To porównanie poziomu cen, a nie cennik hoteli ani koszt wyjazdu. |

## Z4. Ceny: ceny_rest_hot

| Pole | Wpis |
|---|---|
| Wskaźnik | Indeks poziomu cen w kategorii "Restauracje i hotele" [UE27 = 100] |
| Instytucja | Eurostat |
| Zbiór | prc_ppp_ind "Purchasing power parities, price level indices, nominal and real expenditures by analytical categories - based on COICOP 1999"; wymiary: `na_item=PLI_EU27_2020`, `ppp_cat=A0111` (Restaurants and hotels) |
| Dane i okres | Dane roczne, użyty rok 2024 (najnowszy dostępny dla każdego z 21 krajów); stan zbioru z 2025-07-10 |
| Adres źródła | https://ec.europa.eu/eurostat/databrowser/product/view/prc_ppp_ind |
| Endpoint API | `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_ppp_ind?format=JSON&lang=en&na_item=PLI_EU27_2020&ppp_cat=A0111&sinceTimePeriod=2015` |
| Plik źródłowy | `raw/eurostat/prc_ppp_ind.json` |
| Metodologia | Bez przeliczeń. Rok zapisany w polu `ceny_rest_hot_rok`. |
| Metadane i ograniczenia | Jak w Z3. Rok danych (2024) jest inny niż w Z3 (2025), dlatego tych dwóch indeksów nie należy od siebie odejmować. |

## Z5. Bezpieczeństwo: bezp_zabojstwa, bezp_rozboje, bezp_kradzieze

| Pole | Wpis |
|---|---|
| Wskaźniki | Zabójstwa, rozboje i kradzieże zarejestrowane przez policję [liczba na 100 tys. mieszkańców] |
| Instytucja | Eurostat (dane od policji krajowych, wspólne badanie Eurostat-UNODC) |
| Zbiór | crim_off_cat "Police-recorded offences by offence category"; wymiary: `unit=P_HTHAB`, `iccs=ICCS0101` (Intentional homicide), `ICCS0401` (Robbery), `ICCS0502` (Theft) |
| Dane i okres | Dane roczne, użyty rok 2024 (najnowszy dostępny dla każdego z 21 krajów); stan zbioru z 2026-11-25 |
| Adres źródła | https://ec.europa.eu/eurostat/databrowser/product/view/crim_off_cat |
| Endpoint API | `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_off_cat?format=JSON&lang=en&unit=P_HTHAB&iccs=ICCS0101&iccs=ICCS0401&iccs=ICCS0502&sinceTimePeriod=2015` |
| Plik źródłowy | `raw/eurostat/crim_off_cat.json` |
| Metodologia | Bez przeliczeń (przeliczenie na 100 tys. mieszkańców wykonał Eurostat). Zabójstwa zaokrąglone do 0,01, pozostałe do 0,1. |
| Metadane i ograniczenia | Wartość dotyczy całego kraju. Statystyka obejmuje tylko czyny zgłoszone i zarejestrowane; kraje różnią się definicjami i zasadami liczenia, więc kradzieże i rozboje są słabo porównywalne między krajami. Najlepiej porównywalne są zabójstwa. |

## Z6. Bezpieczeństwo: bezp_okolica

| Pole | Wpis |
|---|---|
| Wskaźnik | Odsetek ludności zgłaszającej problem przestępczości, przemocy lub wandalizmu w okolicy zamieszkania [%] |
| Instytucja | Eurostat, badanie EU-SILC (europejskie badanie dochodów i warunków życia) |
| Zbiór | ilc_mddw03 "Crime, violence or vandalism in the area"; wymiary: `hhcomp=TOTAL`, `rskpovth=TOTAL`, `unit=PC` |
| Dane i okres | Użyty rok 2023 (najnowszy dostępny dla każdego z 21 krajów); stan zbioru z 2026-12-16 |
| Adres źródła | https://ec.europa.eu/eurostat/databrowser/product/view/ilc_mddw03 |
| Endpoint API | `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_mddw03?format=JSON&lang=en&hhcomp=TOTAL&rskpovth=TOTAL&sinceTimePeriod=2015` |
| Plik źródłowy | `raw/eurostat/ilc_mddw03.json` |
| Metodologia | Bez przeliczeń. Rok zapisany w polu `bezp_okolica_rok`. |
| Metadane i ograniczenia | Wartość dotyczy całego kraju i jest oceną własną ankietowanych, a nie liczbą przestępstw. |

## Z7. Bezpieczeństwo: bezp_noc, bezp_kradziez_ankieta, bezp_napasc_ankieta

| Pole | Wpis |
|---|---|
| Wskaźniki | (1) Odsetek mieszkańców, którzy zgadzają się ze zdaniem "czuję się bezpiecznie, idąc samotnie nocą po moim mieście" [%]; (2) odsetek mieszkańców, którym w ostatnich 12 miesiącach skradziono w mieście pieniądze lub mienie (im lub komuś z gospodarstwa domowego) [%]; (3) odsetek mieszkańców, którzy w ostatnich 12 miesiącach zostali w mieście napadnięci lub obrabowani [%] |
| Odbiorca / obszar | 33 miasta: 30 w UE i 3 w Turcji (badanie obejmuje łącznie 83 miasta) |
| Instytucja | Komisja Europejska, Dyrekcja Generalna ds. Polityki Regionalnej i Miejskiej (DG REGIO); badanie zrealizował Ipsos |
| Zbiór | "Survey on the Quality of Life in European Cities 2023", plik z danymi zagregowanymi, arkusz "QoL in European cities 2023_V2"; pytania Q2_3 (wiersz TB_Q2_3, odpowiedź "Top2"), Q8 (odpowiedź "Yes"), Q9 (odpowiedź "Yes") |
| Dane i okres | Badanie z 2023 roku; plik poprawiony przez wydawcę 18 września 2024 |
| Adres źródła | Strona badania: https://ec.europa.eu/regional_policy/information-sources/maps/quality-of-life_en |
| Adres pliku | https://ec.europa.eu/regional_policy/sources/reports/qol2023/quality_of_life_european_cities_2023_aggregated_data.xlsx |
| Pliki źródłowe | `raw/dgregio/quality_of_life_european_cities_2023_aggregated_data.xlsx` oraz ten sam arkusz zapisany jako tekst: `raw/dgregio/arkusz_dane.tsv` (bez zmiany wartości, skrypt `skrypty/xlsx_na_tsv.py`) |
| Metodologia | Wartość z pliku (ułamek) pomnożona przez 100 i zaokrąglona do 0,1. W (1) "Top2" oznacza sumę odpowiedzi "raczej się zgadzam" i "zdecydowanie się zgadzam"; podstawą są wszyscy ankietowani, łącznie z odpowiedziami "nie wiem". Miasto w pliku odnajdywane po numerze z kolumny `kod_badania` w `miejsca.csv`. |
| Metadane i ograniczenia | Ponowne wykorzystanie dokumentów Komisji dozwolone pod warunkiem podania źródła (EC/DG REGIO). Próba to ok. 850 ankiet na miasto, więc różnice rzędu 2-3 punktów procentowych nie są istotne. Ankieta opisuje mieszkańców, nie turystów. |

## Podróż: odleglosc_km, czas_lotu_h (obliczenie własne)

| Pole | Wpis |
|---|---|
| Wskaźniki | Odległość w linii prostej od Warszawy [km]; szacowany czas lotu bezpośredniego z Warszawy [h] |
| Odbiorca / obszar | 46 miast |
| Dane wejściowe | Współrzędne miast (`miejsca.csv`) i punktu startu (`start.json`), oba z Z2 |
| Wzór na odległość | Wzór haversine: a = sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2); d = 2R · atan2(√a, √(1-a)); R = 6371 km; φ to szerokość, λ to długość geograficzna w radianach |
| Wzór na czas lotu | czas_lotu_h = odleglosc_km / 800 + 0,5 |
| Założenia | Średnia prędkość lotu 800 km/h i stały narzut 0,5 h na start i lądowanie to założenia zespołu, a nie dane ze źródła. Są zapisane w `data.json` w polu `meta.zalozenia_czasu_lotu`. |
| Ograniczenia | To przybliżenie: lot bezpośredni po najkrótszej drodze, bez przesiadek, dojazdu na lotnisko i odprawy. Wskaźnik nie mówi, czy bezpośrednie połączenie istnieje. Służy do odsiania bardzo dalekich kierunków, a nie do planowania podróży. |

## Z10. Bezpieczeństwo: swiat_zabojstwa (jeszcze nie pobrane)

| Pole | Wpis |
|---|---|
| Wskaźnik | Zabójstwa na 100 tys. mieszkańców, kraje całego świata |
| Instytucja | Bank Światowy, baza World Development Indicators (dane źródłowe: UNODC) |
| Zbiór | Wskaźnik VC.IHR.PSRC.P5 "Intentional homicides (per 100,000 people)" |
| Adres źródła | Opis API: https://datahelpdesk.worldbank.org/knowledgebase/articles/889392 |
| Endpoint API | `https://api.worldbank.org/v2/country/all/indicator/VC.IHR.PSRC.P5?format=json&date=2015:2025&per_page=20000` |
| Plik źródłowy | `raw/bank_swiatowy/VC.IHR.PSRC.P5.json` (jeszcze go nie ma) |
| Metodologia | Bez przeliczeń. Dla kraju brany jest najnowszy rok z wartością; rok w polu `swiat_zabojstwa_rok`. |
| Stan | 2026-12-19 API odpowiadało błędem 502 na zapytania o dane (strona z opisem wskaźnika działała). Skrypt `skrypty/4_pobierz_bank_swiatowy.js` jest gotowy. Do czasu pobrania pole ma wartość null. Po pobraniu uzupełnić ten wpis o rok danych i datę pobrania. |

## Z11. Atrakcje: parki_rozrywki, parki_znane, aquaparki

| Pole | Wpis |
|---|---|
| Wskaźniki | Liczba parków rozrywki w promieniu 50 km od centrum miasta; liczba parków rozrywki z odnośnikiem do Wikidanych lub Wikipedii ("znane"); liczba aquaparków w promieniu 50 km |
| Instytucja / dostawca | OpenStreetMap (mapa tworzona przez społeczność), dostęp przez Overpass API |
| Dane i okres | Stan mapy w chwili pobrania; znacznik czasu jest w każdym pliku raw (`osm3s.timestamp_osm_base`) |
| Adres źródła | Opis: https://wiki.openstreetmap.org/wiki/Overpass_API |
| Endpoint API | `https://overpass-api.de/api/interpreter`, zapytanie: `[out:json][timeout:60];(nwr["tourism"="theme_park"](around:50000,<lat>,<lon>);nwr["leisure"="water_park"](around:50000,<lat>,<lon>););out tags center;` |
| Pliki źródłowe | `raw/parki/<id_miasta>.json` |
| Metodologia | Zliczenie obiektów z tagiem `tourism=theme_park` (parki rozrywki) i `leisure=water_park` (aquaparki). Park "znany" to obiekt `tourism=theme_park`, który ma tag `wikidata` lub `wikipedia`. Nazwy znanych parków są w polu `parki_znane_nazwy`. |
| Metadane i ograniczenia | Licencja ODbL, wymagane podanie źródła (© autorzy OpenStreetMap). Pokrycie mapy jest nierówne między krajami. Tag "park rozrywki" obejmuje i małe lunaparki, i duże parki tematyczne. Jeden duży kompleks może być opisany jako kilka obiektów (np. ośrodek i jego parki osobno), więc liczby są orientacyjne. Promień 50 km to założenie zespołu (wycieczka jednodniowa). Miasto bez pliku w `raw/parki/` ma null (brak danych), a nie zero. |

## Dane wpisane ręcznie

Plik `miasta.json` zawiera wybór 46 miast oraz ich polskie nazwy, nazwy krajów i kody: `kod_iso` (ISO 3166-1 alfa-2), `kod_eurostat` (taki sam, poza Grecją: EL zamiast GR) i `kod_badania` (numer miasta w pliku Z7). To jedyne dane, które nie pochodzą z pobranych plików. Miasta europejskie i tureckie wybrano spośród miast objętych badaniem Z7, tak żeby były wśród nich kierunki nadmorskie i miasta na krótki wyjazd. 13 dalekich kierunków to wybór zespołu (popularne cele wyjazdów wakacyjnych poza Europę); mają `kod_badania` równy null. Ręcznie wybrany jest też punkt startu podróży: Warszawa.

## Kontrola

Po zbudowaniu `data.json` wybrane wartości zostały policzone drugi raz, niezależnie, wprost z plików `raw/` (klimat dla 4 miast w 3 miesiącach, wskaźniki Eurostatu dla 4 krajów, ankieta dla 5 miast). Wszystkie się zgodziły. Pliki pogodowe nie zawierają pustych wartości. Odległości dla trzech miast zostały policzone drugi raz innym zapisem wzoru i też się zgodziły.

## Mapa: granice państw (podkład)

| Pole | Wpis |
|---|---|
| Wskaźnik | Granice państw, tylko tło mapy w aplikacji |
| Instytucja / dostawca | Natural Earth, plik GeoJSON z repozytorium `nvkelso/natural-earth-vector` |
| Dane i okres | Admin 0 Countries, skala 1:50 mln, pobrane 2026-12-20 |
| Adres źródła | https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson |
| Plik źródłowy | `raw/mapa/ne_50m_admin_0_countries.geojson` |
| Metodologia | Bez przeliczeń, rysowane w odwzorowaniu Merkatora |
| Metadane i ograniczenia | Domena publiczna. Granice uproszczone, służą tylko orientacji. |

## Ocena w oknie rekomendacji (obliczenie własne)

| Pole | Wpis |
|---|---|
| Wskaźnik | Ocena miasta w miesiącu, 0-100 |
| Dane wejściowe | temp_max, dni_deszcz, ceny_ogol, ceny_rest_hot, bezp_noc, bezp_kradziez_ankieta, bezp_napasc_ankieta, bezp_zabojstwa, czas_lotu_h |
| Metodologia | Tylko miasta i miesiące spełniające progi użytkownika. Ocena = 100 * suma(waga * ocena cząstkowa) / suma wag. Temperatura: 1 w środku przedziału użytkownika, 0 na jego brzegach. Deszcz: 1 - dni / najwięcej dni w danych. Pozostałe: skala min-max po wszystkich porównywanych miastach (1 = najlepiej); ceny to średnia 2 wskaźników, bezpieczeństwo średnia 4. Dla miasta bierzemy najlepszy miesiąc z wybranego terminu. |
| Założenia zespołu | Wagi 0-5 (rodzina: temperatura 3, deszcz 3, ceny 3, bezpieczeństwo 5, lot 3; para: 4, 3, 5, 2, 1; emeryt: 4, 2, 5, 5, 3). Rodzina domyślnie szuka w lipcu i sierpniu. |
| Ograniczenia | Ocena jest względna w tym zbiorze miast. Zależy od wag i progów. Skala min-max powiększa małe różnice. Ceny i zabójstwa dotyczą kraju. Brak którejś wartości wyklucza miasto z rankingu. |

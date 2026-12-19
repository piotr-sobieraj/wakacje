# Metody wizualizacji danych / Projekt zaliczeniowy - wymagania

Uwaga: to treść wytycznych prowadzącego wklejona przez Piotra do rozmowy (temat 1 i część wspólna, strony 3-5). Opisy pozostałych tematów nie są tu zawarte.

## 1. Gdzie pojechać na wakacje?

**Interaktywny doradca podróży**

Aplikacja pomaga wybrać kierunek i termin wyjazdu według potrzeb konkretnego użytkownika. Powinna umożliwiać analizę alternatywnych miast lub regionów, a nie tylko prezentację statystyk turystycznych.

- Przykładowe kryteria: temperatura, opady, nasłonecznienie, sezonowość, poziom cen, dostępność atrakcji, transport, natężenie ruchu turystycznego, warunki wypoczynku.
- Przykładowe decyzje: wybór miesiąca i miast, progi MIN/MAX (np. temperatura, budżet, liczba dni deszczowych), odrzucanie niespełniających warunków kierunków, porównanie pozostałych.
- Warto przygotować dane dla kilku miesięcy i odpowiednio szerokiej grupy miejsc, aby użytkownik miał rzeczywisty wybór.

## Wspólny charakter przyszłej aplikacji

Każdy z tematów dotyczy systemu wspomagania decyzji. Użytkownik może mieć różne priorytety: chce rozważać tylko wybrane miejsca, wskazać warunki graniczne oraz zobaczyć, które propozycje odpadają i z jakiego powodu. Pozostałe propozycje będzie można analizować za pomocą różnych wizualizacji, w tym wykresów, map i elementów dashboardu.

**Ważne** Powyższe opisy i wskaźniki są inspiracją do zbierania danych, a nie ostatecznym katalogiem funkcji i wymaganych miar. Szczegółowe wytyczne techniczne oraz kryteria oceny podam za dwa tygodnie.

## Wytyczne do przygotowania danych – przed zajęciami zaliczeniowymi

1. **Określ odbiorcę i jego decyzje.** Napisz, komu aplikacja ma pomagać, jakie pytania może zadawać i jakie ograniczenia może nałożyć (MIN, MAX, wybór obszarów, czas, kryteria jakościowe). Dopiero wtedy dobieraj wskaźniki.
2. **Zaplanuj szeroki, ale spójny zestaw danych.** Uwzględnij kilka niezależnych grup czynników, zarówno pozytywnych, jak i negatywnych. Nie ograniczaj się do dwóch łatwych kolumn; zastanów się, jakich informacji może potrzebować wymagający użytkownik.
3. **Zadbaj o porównywalność miejsc.** Dane powinny dotyczyć tych samych typów jednostek (państwa / województwa / miasta), mieć spójne identyfikatory, jednostki i możliwie podobne lata. Dla trendów przygotuj szereg czasowy, a dla sezonowości – dane miesięczne.
4. **Szukaj przede wszystkim wiarygodnych źródeł pierwotnych.** Preferowane są urzędy statystyczne, instytucje publiczne, organizacje międzynarodowe i udokumentowane serwisy danych. Artykuł prasowy nie zastępuje źródłowej tabeli lub API.
5. **Zapisz pochodzenie KAŻDEGO wskaźnika.** Podaj pełną nazwę instytucji, tytuł zbioru/tabeli, bezpośredni adres URL lub endpoint API, rok danych, datę pobrania, jednostkę, zakres geograficzny, definicję i ewentualne ograniczenia wykorzystania.
6. **Pobierz i uporządkuj pliki.** Możesz wykorzystać API, CSV lub JSON. Zachowaj pliki źródłowe i przygotuj jednolity zestaw do aplikacji (np. data.json / data.csv) z czytelnymi polami, identyfikatorami miejsc, datą i brakami danych.
7. **Dokumentuj przetwarzanie.** Jeśli przeliczasz waluty, uśredniasz dane, obliczasz wskaźniki na mieszkańca lub tworzysz indeks, zapisz wzór, założenia, źródło danych wejściowych i sposób obliczenia. Nie ukrywaj przybliżeń.
8. **Sprawdź kompletność i wiarygodność.** Odróżniaj brak danych od zera; nie zastępuj braków liczbami wymyślonymi przez AI. Nie dopasowuj na siłę wartości z różnych lat, definicji lub poziomów administracyjnych.
9. **Przetestuj możliwość wykorzystania.** Przed zaliczeniem sprawdź, czy pliki można odczytać z JavaScript, czy klucze geograficzne umożliwiają połączenie z mapą oraz czy dane wystarczają do filtrowania i sensownego porównywania propozycji.

## Jak udokumentować źródła?

Przygotuj plik ŹRÓDŁA.md / SOURCES.md lub tabelę źródeł. Przykładowy wpis (bez podawania fikcyjnych wartości):

| Pole | Przykład wpisu |
|---|---|
| Wskaźnik | Średnia temperatura powietrza w lipcu [°C] |
| Odbiorca / obszar | Wybrane miasta Europy |
| Instytucja / dostawca | Open-Meteo — dane historyczne oparte na reanalizie |
| Dane i okres | Dzienne wartości historyczne z reanalizy; średnia miesięczna wyliczona przez zespół |
| Adres źródła | https://open-meteo.com/en/docs/historical-weather-api |
| Metodologia | Średnia z wartości dziennych; dokładnie zdefiniować lata |
| Metadane | Data pobrania, licencja, ograniczenia i uwagi o brakach danych |

## Co przygotować przed dniem zaliczenia?

Wybór tematu i odbiorcy; pliki źródłowe; uporządkowany JSON/CSV; spis wskaźników z jednostkami; wykaz adresów i nazw instytucji; krótką informację o brakach, obliczeniach i porównywalności danych. Można przygotować plan interfejsu. W czasie 180-minutowych zajęć zespół ma wykonać i ukończyć projekt programistyczny; obrona może odbyć się na kolejnym spotkaniu.

## Przykładowe wiarygodne źródła danych

Poniższe serwisy są punktem wyjścia, a nie zamkniętą listą. W pracy należy podać konkretną tabelę lub zapytanie API, z którego faktycznie korzystano — sama strona główna instytucji nie wystarczy.

### Podróże i warunki życia

- **Open-Meteo – Historical Weather API** – temperatury, opady i inne parametry historyczne; wyniki historyczne nie są prognozą pogody.
  https://open-meteo.com/en/docs/historical-weather-api
- **Eurostat – noclegi w wybranych miastach (tour_occ_ninc)** – sezonowość i ruch turystyczny; tylko miasta objęte zbiorem.
  https://ec.europa.eu/eurostat/databrowser/product/view/tour_occ_ninc?lang=en
- **Eurostat – indeks poziomu cen (tec00120)** – porównania krajów (UE = 100); to nie jest cennik hoteli ani koszt wyjazdu do miasta.
  https://ec.europa.eu/eurostat/databrowser/product/view/tec00120
- **OpenStreetMap – Overpass API** – geograficzne punkty usług i atrakcji; pokrycie danych może być niepełne.
  https://wiki.openstreetmap.org/wiki/Overpass_API

### Jakość życia i porównania regionalne

- **Eurostat – Quality of life** – wskaźniki opisujące różne wymiary jakości życia w krajach europejskich.
  https://ec.europa.eu/eurostat/web/quality-of-life
- **Eurostat – API** – pobieranie danych statystycznych wraz z metadanymi i wymiarami.
  https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction
- **World Bank – Indicators API** – wskaźniki rozwoju gospodarczego i społecznego; sprawdzać lata i definicje.
  https://datahelpdesk.worldbank.org/knowledgebase/articles/889392

### Przedsiębiorczość i dane lokalne

- **Eurostat – Business demography** – liczba nowo powstających firm, demografia przedsiębiorstw i rozwój firm.
  https://ec.europa.eu/eurostat/web/business-demography/information-data
- **Eurostat – koszty pracy** – koszty pracy, zakres badania i porównywalność międzynarodowa.
  https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Hourly_labour_costs
- **OECD – Corporate Income Tax Rates Database** – stawki podatkowe i ich definicje; nie są prostą miarą realnych podatków każdej firmy.
  https://www.oecd.org/en/data/datasets/corporate-income-tax-rates-database.html
- **World Bank – Business Ready (B-READY)** – otoczenie regulacyjne działalności; sprawdzić pokrycie krajów i roczniki.
  https://datacatalog.worldbank.org/search/dataset/0066291/business-ready-b-ready
- **GUS – Bank Danych Lokalnych, API** – polskie województwa, powiaty i gminy: demografia, gospodarka, społeczeństwo.
  https://api.stat.gov.pl/home/bdlapi

**Zasada wiarygodności** Dane wygenerowane przez AI, wartości oszacowane bez metodologii oraz nieudokumentowane rankingi nie są akceptowalnym zamiennikiem danych rzeczywistych. AI może pomagać w wyszukiwaniu, pobieraniu i obróbce, ale nie jest źródłem statystycznym.

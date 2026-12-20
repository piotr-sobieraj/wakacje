# Rejestr AI (AI_LOG)

Projekt: Gdzie pojechać na wakacje? Interaktywny doradca podróży (Metody wizualizacji danych, UŁ, 2026/2027).

## Narzędzia i skille

| Narzędzie / skill | Źródło | Zakres użycia |
|---|---|---|
| Claude Code (rozszerzenie VS Code), model Claude Opus 5.5 (`claude-opus-5-5`) | Anthropic | kod aplikacji, dokumentacja, testy w przeglądarce bez okna |
| Skill `doradca-podrozy` (własny) | `.claude/skills/doradca-podrozy/SKILL.md` w tym repozytorium | zasady projektu dla agenta: żadna liczba z AI, `raw/` nietknięte, brak danych = `null`, prosty kod z polskimi nazwami |
| Skill `dataviz` (wbudowany w Claude Code) | Anthropic, skill dołączony do Claude Code | dobór kolorów serii i sprawdzenie palety skryptem `validate_palette.js` (kontrast, rozróżnialność przy daltonizmie) |

Układ wpisu: autor | narzędzie / skill | rzeczywisty prompt | cel | rezultat | weryfikacja | wkład własny.

Prompty są przepisane dosłownie, z oryginalną pisownią.

## Sesja 2026-12-20, autor: Wiktor Szczepanik

### 1. Pobranie repozytorium
- **Narzędzie:** Claude Code
- **Prompt:** "pobierz to repo https://github.com/piotr-sobieraj/wakacje.git"
- **Cel:** praca na danych przygotowanych przez Piotra.
- **Rezultat:** sklonowane repozytorium.
- **Weryfikacja:** obecność `data.json`, `README.md`, `raw/`.
- **Wkład własny:** wybór repozytorium zespołu jako punktu wyjścia.

### 2. Plan aplikacji
- **Narzędzie:** Claude Code, skill `doradca-podrozy`
- **Prompt:** "przeczytaj zawartość projektu zwłaszcza plik readme i opracuj projekt zanim go stworzysz przedstaw mi go, bez atrakcji"
- **Cel:** plan interfejsu przed pisaniem kodu.
- **Rezultat:** plan widoków (filtry, ranking, mapa, porównanie, kalendarz) i decyzja o pominięciu atrakcji.
- **Weryfikacja:** plan przeczytany przed akceptacją; decyzja "bez atrakcji" wynika z braków danych (parki tylko dla 19 z 46 miast).
- **Wkład własny:** decyzja o wykluczeniu atrakcji.

### 3. Pytanie o brakujące dane
- **Narzędzie:** Claude Code
- **Prompt:** "dlaczego nie mamy danych o kosztach wyjazdu nasłonecznieniu i tłoku, czy można je skądś pobrać?"
- **Cel:** sprawdzić, czy da się dodać kryteria z tematu 1.
- **Rezultat:** odpowiedź: nasłonecznienie jest w Open-Meteo (`sunshine_duration`), tłok częściowo w Eurostacie (tylko Europa), dla kosztu wyjazdu nie ma wiarygodnego źródła. Nic nie pobrano.
- **Weryfikacja:** AI nie podało żadnych wartości zastępczych; braki pozostały brakami.
- **Wkład własny:** decyzja, żeby na razie nie dokładać danych.

### 4. Pierwsza wersja (MVP)
- **Narzędzie:** Claude Code, skill `doradca-podrozy`
- **Prompt:** "przygotuj mvp ogranicz do Europy"
- **Cel:** działająca aplikacja do oceny.
- **Rezultat:** `index.html`, `style.css`, `js/`, mapa Natural Earth w `raw/mapa/` (opisana w `ZRODLA.md`).
- **Weryfikacja:** test w przeglądarce: rodzina w lipcu 3 miasta (Barcelona, Lizbona, Valletta), brak błędów w konsoli.
- **Wkład własny:** ograniczenie zakresu do Europy na start.

### 5. Czytelność i okno rekomendacji
- **Narzędzie:** Claude Code
- **Prompt:** "popracuj nad interfejsem żeby był bardziej czytelny dodatkowo zrób okno z rekomendacjami gdzie samemu przeszukasz wszystkie parametry i doradzisz najlepszy wybór"
- **Cel:** wyjaśnienie, dlaczego miasto jest polecane.
- **Rezultat:** karta rady z oceną 0-100, mocnymi i słabymi stronami, drugim miejscem i testem stabilności (każda waga na 0 i na +3, 10 wariantów). Wzór opisany w `ZRODLA.md`.
- **Weryfikacja:** sprawdzenie wyników dla person (rodzina: Lizbona, lipiec, 64 pkt, 8/10 wariantów).
- **Wkład własny:** wymaganie, żeby rada była uzasadniona, a nie sama liczba.

### 6. Brakująca persona i odrzucone na mapie
- **Narzędzie:** Claude Code
- **Prompt:** "dodaj emeryta z data.md którego pominąłeś, zaznacz na mapie świata odrzucone miasta na czerwono"
- **Cel:** trzecia persona z `data.md`.
- **Rezultat:** persona "Emeryt 67 lat", czerwony ✕ na mapie dla odrzuconych.
- **Weryfikacja:** **błąd AI wykryty przez człowieka**: AI pominęło personę opisaną w `data.md`.
- **Wkład własny:** wykrycie pominięcia.

### 7. Wyróżnienie persony i wykres radarowy
- **Narzędzie:** Claude Code
- **Prompt:** "usuń przycisk "Uwzględnij Turcję" przyciski z menu kto jedzie zaznaczony powinien mieć inny wygląd żeby było wiadomo o kogo chodzi, przedstaw wykres radarowy z rozkładem parametrów"
- **Cel:** jasny stan wyboru i wykres profilu miasta.
- **Rezultat:** usunięty zbędny przełącznik, zaznaczona karta z ✓ i ramką, radar 5 kryteriów (brak danych = pusta kropka w środku, a nie zero).
- **Weryfikacja:** **uwaga człowieka do projektu AI**: wybrana persona nie była odróżnialna.
- **Wkład własny:** decyzja o radarze i usunięciu przełącznika.

### 8. Kontrola kryteriów i znaczenia cen
- **Narzędzie:** Claude Code
- **Prompty:** "jakie kryteria bierzesz pod uwage w personach" oraz "o co chodzi z cenami w kraju"
- **Cel:** zrozumienie modelu przed obroną.
- **Rezultat:** tabela progów i wag person; wyjaśnienie, że ceny to indeks Eurostatu (UE = 100) dla całego kraju, a nie koszt wyjazdu.
- **Weryfikacja:** porównanie z `js/filtry.js` i `ZRODLA.md`.
- **Wkład własny:** sprawdzenie, czy interpretacja cen jest uczciwa (pkt 16 wytycznych).

### 9. Słowne skale wag i wybór miesięcy
- **Narzędzie:** Claude Code
- **Prompty:** "w menu najlepszego wyboru w opcji wybrać zamiast miesiąc z panelu wybór własny miesiąca, skala ze zdjęcia nie jest intuicyjna musimy mieć tam wartości np. krótki lot - długi lot" oraz "popraw w menu najlepszego wyboru dropdown termin zamien go na miesiace ktore mozemy zaznaczyc w dowolnej ilosci"
- **Cel:** zrozumiałe suwaki dla osób bez wiedzy o modelu.
- **Rezultat:** wagi opisane słowami ("nie liczy się" do "najważniejsze"), kierunki kryteriów słowami, wybór wielu miesięcy przyciskami.
- **Weryfikacja:** **uwaga człowieka do projektu AI**: suwaki z samymi liczbami były nieczytelne (zrzut ekranu).
- **Wkład własny:** projekt słownych etykiet.

### 10. Interfejs według książki
- **Narzędzie:** Claude Code
- **Prompt:** "przeczytaj plik pdf i opracuj nowy interfejs zgodny z zasadami książki" (załącznik: J. Tidwell, C. Brewer, A. Valencia, *Projektowanie interfejsów. Sprawdzone wzorce projektowe*, wyd. III, Helion)
- **Cel:** uzasadnienie decyzji projektowych zasadami.
- **Rezultat:** jedna strona w krokach 1-2-3, wzorce opisane w tabeli w `README.md`, rezygnacja z zakładek.
- **Weryfikacja:** test wszystkich person, przełączania miesięcy, przywracania, pustego wyniku (tMin > tMax), zapamiętania ustawień, szerokości 420 px.
- **Wkład własny:** wybór książki jako podstawy projektu interfejsu.

### 11. Cały świat
- **Narzędzie:** Claude Code
- **Prompt:** "rozszerz na cały świat"
- **Cel:** wszystkie 46 miast.
- **Rezultat:** status "brak danych" (żółty kwadrat, ? w kalendarzu), opcja "Dopuść miasta z brakami danych", oceny niepełne oznaczone ⚠ i ustawione za pełnymi.
- **Weryfikacja:** **błąd modelu wykryty w teście**: Hurghada wygrywała z 97 pkt, bo nie miała danych o cenach i bezpieczeństwie. Poprawka: oceny niepełne idą za pełnymi i mają ostrzeżenie. Druga obserwacja: ocena czasu lotu jest liczona względem wszystkich 46 miast, więc kolejność miast europejskich się zmieniła (np. u rodziny Barcelona przed Burgas).
- **Wkład własny:** decyzja o rozszerzeniu zakresu.

### 12. Ciemny motyw i duży tekst
- **Narzędzie:** Claude Code, skill `dataviz`
- **Prompt:** "ciemny motyw, lepsza czytelność dla emerytów - opcje przełączania"
- **Cel:** dostępność dla persony emeryta.
- **Rezultat:** przełączniki "A+ Duży tekst" i "◐ Ciemny motyw", zapamiętywane w przeglądarce.
- **Weryfikacja:** **pierwsza paleta ciemna AI nie przeszła walidatora** (jasność poza zakresem); użyto #4a8fe2, #2f9e2f, #d9709a, #c98a00, które przeszły wszystkie testy na tle #212328. Test wykrył też, że w trybie dużego tekstu tabela wychodziła poza ekran (1421 px przy oknie 1400 px); po poprawce 1400 px.
- **Wkład własny:** pomysł trybu dla seniorów.

### 13. Porównanie z wymaganiami
- **Narzędzie:** Claude Code
- **Prompty:** "sprawdź wymagania porównaj z obecnym stanem projektu" oraz "porównaj stan projektu z plikiem i wymaganiami w nim zawartymi" (załącznik: MWD-projekt_zaliczeniowy-2026-2027.pdf)
- **Cel:** lista braków przed oddaniem.
- **Rezultat:** braki: wybór lokalizacji (7.4), porównanie profili i wnioski (8.2), porównanie wariantów (9), testy (10), dokumentacja, AI_LOG, karta wkładu.
- **Weryfikacja:** zliczenie braków w `data.json` skryptem (np. `swiat_zabojstwa` 0/46, `ceny_ogol` 36/46).
- **Wkład własny:** do uzupełnienia przez autora.

### 14. Ten plik
- **Narzędzie:** Claude Code
- **Prompt:** "wrzuć AI_LOG.md, karta wkładu Piotr Sobieraj - architektura projektu, Wiktor Szczepanik - projekt interfejsu, Kamil Trzepieciński - testy"
- **Cel:** dokumentacja wymagana w pkt 13.2 i 12.3.
- **Rezultat:** `AI_LOG.md`, `KARTA_WKLADU.md`.
- **Weryfikacja:** do uzupełnienia przez autora.
- **Wkład własny:** podział odpowiedzialności w zespole.

### 15. Współpraca suwaków temperatury
- **Narzędzie:** Claude Code
- **Prompt:** "popraw paski temperatury od do żeby nie dało się dać np. od 9 stopni do 8 stopni niech one współdziałają żeby możliwe było tylko poprawne ustawienie od do i ta sama temperatura"
- **Cel:** uniemożliwić błędny zakres temperatury.
- **Rezultat:** funkcja `pilnujTemperatury` w `js/dane.js`: przesuwany suwak zatrzymuje się na wartości drugiego; równe wartości są dozwolone. Usunięty zbędny komunikat o odwróconym zakresie.
- **Weryfikacja:** test w przeglądarce: start 24-30, "od" na 35 daje 30-30, "do" na 20 daje 30-30, "od" równe "do" dozwolone. Pierwsza wersja testu zapisanych ustawień nie zadziałała z powodu błędu w samym teście (zły klucz w zapisie), po poprawce wynik był zgodny z oczekiwanym.
- **Wkład własny:** wymaganie, żeby suwaki współdziałały, a nie tylko ostrzegały.

### 16. Reset ustawień po odświeżeniu i link do repozytorium
- **Narzędzie:** Claude Code
- **Prompt:** "po odświeżeniu strony ustawienia powinny się resetować wracać do domyślnych dodaj link do repo z info do readme"
- **Cel:** przewidywalny start aplikacji przy każdym pokazie.
- **Rezultat:** usunięte zapamiętywanie ustawień (`zapisz`, `wczytajZapis`); start zawsze od persony Rodzina 2+2. Wygląd (ciemny motyw, duży tekst) nadal jest pamiętany. W `README.md` sekcja "Repozytorium" z linkiem i poprawione nieaktualne zdania.
- **Weryfikacja:** test w przeglądarce: zmiana suwaków, odświeżenie, powrót do wartości domyślnych.
- **Wkład własny:** decyzja, że ustawienia mają się resetować.

### 17. Suwak „od” pcha suwak „do”
- **Narzędzie:** Claude Code
- **Prompt:** "wole żeby pasek temperatury działał tak że jeśli zmieniam pasek "od" i przekroczy on temperature paska "do" to pasek do przesuwa sie razem z paskiem "od""
- **Cel:** zmiana zachowania z wpisu 15: zamiast zatrzymywać ruszany suwak, przesuwamy drugi.
- **Rezultat:** w `pilnujTemperatury` drugi suwak dostaje wartość ruszanego; tak samo w drugą stronę („do” w dół pcha „od”).
- **Weryfikacja:** test w przeglądarce: start 24-30; „od” na 35 daje 35-35; „od” z powrotem na 20 daje 20-35 („do” zostaje); „do” na 10 daje 10-10.
- **Wkład własny:** decyzja o sposobie działania suwaków.

## Przypadki krytycznej weryfikacji (pkt 12.1)

1. **Pominięta persona** (wpis 6): AI nie uwzględniło emeryta z `data.md`; wykrył to człowiek.
2. **Niesprawiedliwy zwycięzca z brakami danych** (wpis 11): oczekiwano, że miasto bez danych nie wygra z kompletnymi; w teście wygrała Hurghada (97 pkt). Poprawiono sortowanie i dodano ostrzeżenie ⚠.
3. **Paleta ciemnego motywu** (wpis 12): kolory zaproponowane przez AI nie przeszły walidatora `dataviz`; wymieniono je na kolory, które przeszły.
4. **Przepełnienie strony** (wpis 12): oczekiwano szerokości 1400 px, było 1421 px; poprawiono CSS.

## Wcześniejsze użycie AI (przygotowanie danych)

Autor: Piotr Sobieraj. Według `README.md` skrypty w `skrypty/` powstały z pomocą AI, a AI nie jest źródłem żadnej wartości. Prompty z tamtej pracy: do uzupełnienia przez Piotra.

## Testy

Autor: Kamil Trzepieciński. Wpisy z użycia AI przy testach: do uzupełnienia.

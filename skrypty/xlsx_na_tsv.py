# Krok pomocniczy: zapisuje arkusz z danymi badania Komisji Europejskiej jako plik tekstowy TSV
# (kolumny rozdzielone tabulatorem), żeby dało się go czytać z JavaScript bez dodatkowych bibliotek.
# Wartości nie są zmieniane. To samo można zrobić ręcznie w Excelu: "Zapisz jako" -> tekst rozdzielany tabulatorami.
# Wymaga biblioteki openpyxl:  pip install openpyxl
# Uruchomienie:  python3 skrypty/xlsx_na_tsv.py

import openpyxl

PLIK_XLSX = "raw/dgregio/quality_of_life_european_cities_2023_aggregated_data.xlsx"
PLIK_TSV = "raw/dgregio/arkusz_dane.tsv"
ARKUSZ = "QoL in European cities 2023_V2"

skoroszyt = openpyxl.load_workbook(PLIK_XLSX, read_only=True, data_only=True)
arkusz = skoroszyt[ARKUSZ]

wyjscie = open(PLIK_TSV, "w", encoding="utf-8")
liczba_wierszy = 0
for wiersz in arkusz.iter_rows(values_only=True):
    pola = []
    for komorka in wiersz:
        if komorka is None:
            pola.append("")
        else:
            # usuwamy z tekstu tabulatory i znaki nowej linii, bo zepsułyby format TSV
            pola.append(str(komorka).replace("\t", " ").replace("\n", " "))
    wyjscie.write("\t".join(pola) + "\n")
    liczba_wierszy += 1
wyjscie.close()
print("Zapisano", PLIK_TSV, "- liczba wierszy:", liczba_wierszy)

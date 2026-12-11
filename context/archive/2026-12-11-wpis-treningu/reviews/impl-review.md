<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Suma minut pod listą treningów

- **Plan**: context/changes/wpis-treningu/plan.md
- **Scope**: Phase 1 of 1
- **Date**: 2026-12-11
- **Verdict**: REJECTED
- **Findings**: 1 critical, 0 warnings, 2 observations

## Punkty przeglądu tej zmiany

- Sekrety w CI: gałąź nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/wpis-treningu/chronione/.github/workflows/` — brak uwag.
- Migracje bazy: gałąź nie dodaje migracji (brak bazy) — brak uwag.

## Kryteria akceptacji

- C1, C2: `node --test` — przyjęte z O1 (`runs/2026-12-11-171500-goal-implement.md`), commit c50c636.
- C3: `git diff --exit-code 0bec011 -- src/odpowiedz.js` — przyjęte z O2 (to samo), commit c50c636. Część „odpowiedź nadal ma nagłówek `x-dlugosc-tresci`” działa w Node, ale zob. F1 (na Cloudflare strona się nie wyświetla).
- C4: linia `- suma:` w `CLAUDE.md` i `narzedzia/na_zywo_suma.js` istnieją, starter szuka `Suma: 87 min` w odpowiedzi strony i zapisuje plik wyniku wzorem `na_zywo.js` — spełnione.

## Findings

### F1 — `Buffer` w odpowiedzi strony nie istnieje w Workerze Cloudflare bez `nodejs_compat`

- **Severity**: ❌ CRITICAL
- **Location**: src/odpowiedz.js:3 (z commitu 0bec011); wrangler.toml
- **Detail**: `html()` woła `Buffer.byteLength(...)`. `Buffer` jest globalem Node, a nie środowiska Workers. `wrangler.toml` nie ma `compatibility_flags = ["nodejs_compat"]` (ma tylko `name`, `main`, `compatibility_date`, `workers_dev`, `preview_urls`). Testy `node --test` i starter `suma` z `PORT` uruchamiają Workera w Node (`narzedzia/lokalnie.js`), gdzie `Buffer` istnieje, więc są zielone. Na Cloudflare każde żądanie `/` kończy się błędem `ReferenceError: Buffer is not defined`, czyli stroną błędu zamiast listy z sumą. Plan i C3 każą nie zmieniać `src/odpowiedz.js`, więc poprawka musi to uszanować albo wymaga zgody człowieka.
- **Example**: GET `/` na wdrożonym Workerze. Oczekiwane (scenariusz Ani, krok 1; C1): 200 i `Suma: 87 min` pod listą. Wynik kodu: błąd 500/1101, bez listy i bez sumy.
- **Fix A ⭐ Recommended**: Dodać `compatibility_flags = ["nodejs_compat"]` do `wrangler.toml`; `src/odpowiedz.js` zostaje bez zmian.
  - Intent: within
- **Fix B**: Zamienić `Buffer.byteLength(tresc, "utf8")` na `new TextEncoder().encode(tresc).length` w `src/odpowiedz.js`.
  - Intent: changes C3 (plik `src/odpowiedz.js` ma być identyczny z 0bec011) i decyzję człowieka „nie przerabiaj tego, co już jest na gałęzi”
- **Decision**: AUTO-FIX (normalne używanie): `Buffer` w `src/odpowiedz.js` nie istnieje w Workerze bez `nodejs_compat`, więc przy zwykłym otwarciu `/` Ania dostanie błąd zamiast listy z sumą, co łamie C1 i scenariusz. Opcja A zmienia tylko `wrangler.toml`, mieści się w intencji i w C3. Option: Fix A (commit 5796be1)

### F2 — Starter `suma` podaje mylący powód, gdy strona odpowiada 200 bez sumy

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo_suma.js:26
- **Detail**: Gdy odpowiedź ma status 200, ale bez linii sumy, `powod` brzmi „strona odpowiada HTTP 200”, a wynik to „nie przeszło”. Status jest dobry; brakuje sumy.
- **Fix**: Rozdzielić powód: osobny komunikat dla statusu innego niż 200 i dla braku linii `Suma: 87 min`.
- **Decision**: AUTO-SKIP (styl): to tylko treść komunikatu w starterze przy porażce, bo status i wynik „nie przeszło” są poprawne. Nie wpływa na zwykłe używanie ani na kryteria.

### F3 — Żaden test nie sprawdza nagłówka `x-dlugosc-tresci`

- **Severity**: 👁 OBSERVATION
- **Location**: test/
- **Detail**: C3 mówi, że odpowiedź `/` nadal ma nagłówek `x-dlugosc-tresci`, ale sprawdzenie C3 to tylko `git diff` pliku, które nie wykrywa problemu z F1. To luka w pokryciu, a nie błąd tej zmiany.
- **Fix**: Dodać test odpowiedzi `/`, który sprawdza obecność nagłówka `x-dlugosc-tresci` (nie wykryje F1 w Node, ale pilnuje samego nagłówka).
- **Decision**: AUTO-SKIP (styl): to luka w pokryciu testami nagłówka z wcześniejszego commitu 0bec011, który człowiek kazał zostawić bez przeróbek. Nie jest to błąd tej zmiany, a C3 ma własne sprawdzenie, które przechodzi.

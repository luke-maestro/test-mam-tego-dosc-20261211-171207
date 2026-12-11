# Plan: Suma minut pod listą treningów

## Overview

Funkcja `strona` w `src/index.js` dostaje pod listą linię `Suma: N min`, liczoną z przekazanej listy. Do `narzedzia/` dochodzi starter sprawdzenia na żywo `suma`, a `CLAUDE.md` dostaje jego linię w `## Sprawdzenie na żywo`.

**Co usuwa albo zastępuje.** Nic, bo zmiana tylko dokłada linię sumy i starter.

## Części

- Strona — `src/index.js`, `test/strona.test.js`
- Sprawdzenie na żywo — `narzedzia/na_zywo_suma.js`, `CLAUDE.md`

Zmienia układ: nie

## Decyzje planu

- Suma to `reduce` po `minuty` w `strona`, w osobnym `<p id="suma">` po `<ul>`; najmniejsza wersja, bez nowej funkcji ani modułu.
- Starter `suma` to osobny plik `narzedzia/na_zywo_suma.js` na wzór `na_zywo.js`, bo `na_zywo.js` sprawdza krok `strona`; ten sam wzór wyniku i ta sama instancja z `lokalnie.js`.
- Starter szuka `Suma: 87 min` (suma z `TRENINGI` obliczona w starterze, nie wpisana na stałe).

## What We're NOT Doing

- Nie ruszamy `src/odpowiedz.js` ani commitu 0bec011.
- Nie zmieniamy `## Wdrożenie` w `CLAUDE.md`.
- Brak zapisu treningów, sum tygodniowych i filtrów.

## Phase 1: Suma na stronie i jej sprawdzenie

**Criteria**: C1, C2, C3, C4

### Changes Required:

**File**: `src/index.js`, `test/strona.test.js`

**Intent**: `strona` dokłada po liście linię `Suma: <suma minut> min` liczoną z argumentu; testy: lista `TRENINGI` daje `Suma: 87 min`, lista z jednym treningiem 20 min daje `Suma: 20 min`.

**File**: `narzedzia/na_zywo_suma.js`, `CLAUDE.md`

**Intent**: starter `suma` jak `na_zywo.js`, sprawdza w odpowiedzi strony linię z sumą minut i zapisuje plik wyniku według tego samego wzoru; w `CLAUDE.md` w `## Sprawdzenie na żywo` linia `- suma: \`node narzedzia/na_zywo_suma.js\``.

### Success Criteria:

#### Automated Verification:

- [ ] `node --test`
- [ ] `git diff --exit-code 0bec011 -- src/odpowiedz.js`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Plik src/odpowiedz.js pochodzi z wcześniejszego commitu 0bec011 na gałęzi i zostaje bez zmian.
  - **Why**: Człowiek kazał dokończyć kawałek na gałęzi bez przerabiania tego, co już na niej jest (C3).
  - **Criteria**: C3
  - **Files**: `src/odpowiedz.js`
- **PC2 (Phase 1)**: Poprawka z przeglądu (F1): do `wrangler.toml` dochodzi `compatibility_flags = ["nodejs_compat"]`, bo `Buffer` z `src/odpowiedz.js` nie istnieje w Workerze bez tej flagi.
  - **Why**: Bez flagi strona `/` na Cloudflare kończy się błędem zamiast listy z sumą; poprawka nie rusza `src/odpowiedz.js` (C3).
  - **Criteria**: C1, C3
  - **Files**: `wrangler.toml`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Suma na stronie i jej sprawdzenie

#### Automated

- [x] 1.1 Pełny zestaw testów przechodzi (`node --test`) — c50c636
- [x] 1.2 `src/odpowiedz.js` bez zmian względem 0bec011 — c50c636

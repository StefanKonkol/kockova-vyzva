# Kocková výzva

Jednoduchý zapisovač bodov pre kockovú hru (v štýle Kniffel / Yahtzee) v slovenčine.
Hádžete vlastnými kockami, aplikácia počíta body, súčty, bonusy a víťaza.

## Funkcie
- 1 až 6 hráčov na jednom zariadení, vlastné mená, striedanie hráčov
- 13 kategórií: Jednotky – Šestky, Trojica, Štvorica, Full house, Malá a Veľká postupka,
  Päť rovnakých, Voľný súčet
- Bonus +35 za hornú časť (≥ 63), extra bonus +50 za ďalšie Päť rovnakých
- Zápis ťuknutím: počet kociek (horná časť), „Mám to“ (full house, postupky, päť rovnakých),
  alebo zadanie piatich kociek – body sa vypočítajú automaticky; Škrtnúť = 0
- Späť (oprava posledného zápisu), automatické uloženie rozohranej hry
- Vyhodnotenie s animáciou víťaza, Hrať znova
- Rebríček, štatistiky hráčov, história hier (LocalStorage)
- Pravidlá v aplikácii, svetlý a tmavý režim, PWA – inštalácia do mobilu a funguje offline

## Spustenie
```bash
npm install
npm run dev      # vývoj
npm test         # testy hernej logiky
npm run build    # produkčná verzia do priečinka dist/
```

## Zverejnenie zadarmo (aby šla nainštalovať do mobilu)
Obsah priečinka `dist/` nahrajte na ľubovoľný statický hosting s HTTPS
(GitHub Pages, Netlify Drop, Cloudflare Pages). Potom stránku otvorte v mobile
a zvoľte „Pridať na plochu“ / „Inštalovať aplikáciu“.

## Štruktúra
- `src/game/` – herná logika bez UI (kategórie, bodovanie, priebeh hry, ukladanie, štatistiky) + testy
- `src/components/` – obrazovky a ovládacie prvky
- `src/hooks/` – svetlý/tmavý režim

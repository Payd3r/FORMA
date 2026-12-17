# Roadmap mobile PWA (iPhone, iOS 26/27)

Telefono reale collegato via USB (script in `.claude/scripts/iphone/`, TAB_MATCH `forma.andrea-mauri`). Un solo agente alla volta sul telefono.

## Fasi
0. Setup: script iPhone portati da NESSO, skill iOS già globali (ios-design, ios-pwa, ios-build-workflow, design-qa, a11y-audit, delega-agenti, react-best-practices). [fatto]
1. Audit baseline su telefono (agente): ogni pagina, tastiera, bottom sheet, calcoli, navigazione → `output/agents/audit-1.md`.
2. In parallelo (path disgiunti, solo codice):
   - A. SVG esercizi mancanti (`ExerciseArt.tsx`, `data/exercises.ts`).
   - B. Verifica logica calcoli/numeri (`lib/training.ts`, `recovery.ts`, `progress`, `history`) con test.
3. Fix da me:
   - Top safe area iOS 27: niente frosted glass/status bar translucent; header opaco con padding safe-area.
   - Header fissi → ridotti e sticky allo scroll.
   - Bottom sheet + tastiera (visualViewport, `--keyboard-inset`).
   - Layout mobile per pagina (tipografia, elementi nascosti, impaginazione, target ≥44px, input ≥16px).
4. Deploy (`docker compose up -d --build fitness-web`) + audit 2 su telefono (agente) → verifica correzioni.
5. Fix residui, ciclo finale, typecheck/lint/test/build.

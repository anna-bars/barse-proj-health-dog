# Health Dog — Rive Integration Docs

Live Rive demo + integration documentation for the quit-nicotine companion dog mascot (UpSkillHero).

## Verified from the .riv, byte-for-byte

- State machine name is literally **`Dog Controller`** — renamed from the Rive default (`State Machine 1`) in this update, verified in the file.
- **11 triggers total**, no Number or Boolean inputs at all:
  - Blink folder: `trg_blink`, `trg_slow_blink`
  - Idle Variation Triggers folder: `trg_idle_b`, `trg_idle_c`
  - Main Triggers folder: `trg_onboarding`, `trg_stand_up`, `trg_sit_down`, `trg_sleep`, `trg_wake_up`, `trg_celebrate`, `trg_concern`
- All three sitting-idle animation clips (`Sitting Idle A9`, `Sitting Idle B9`, `Sitting Idle C9`) are present in the file.

## What's inside

- **Hero** — live `health-dog.riv` canvas, all 11 triggers as color-coded buttons grouped exactly like the editor's own Inputs panel (Blink / Idle Variations / Main Triggers), plus auto-blink on the client-specified random 3–6s cadence — suppressed entirely while the dog is in Sleep Loop.
- **Docs** — Overview, the sit/stand/sleep three-base-pose architecture, full trigger reference, JS / React Native examples, auto-blink, best practices (quoted directly from the client's Animation Brief, not paraphrased), checklist.

## Run it

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

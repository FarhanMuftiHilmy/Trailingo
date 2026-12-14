# ECON-INSTRUMENT-003 — Dramatic Melancholy Relic Instrument & Acoustic Synthesis

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-09-02
**Owner:** Game Systems & Audio Design Team
**Approver:** Lead Audio & Systems Designer
**Related Issue:** AUDIO-101
**Code Reference:** `src/lib/melancholyAudio.ts`, `src/components/MelancholyInstrumentModal.tsx`, `apps/server/src/index.ts`

---

## 1. Description
Governs the configuration, audio synthesis parameters, equipment stat scaling, and interaction rules for the **Requiem Viol of Desolate Memories** (Dramatic Melancholy Instrument).

---

## 2. Context & Scope
Evaluated when the player equips the relic instrument in the armory, activates background atmospheric playback, or interacts with the virtual cello fingerboard.

---

## 3. Rule Specification

### Equipment Item Definition
- **Identifier:** `item_requiem_viol` / `shop_requiem_viol`
- **Name:** Requiem Viol of Desolate Memories
- **Item Type:** `relic` (Occupies single relic slot in `equippedItems.relicId`)
- **Rarity:** `Legendary`
- **Gold Cost:** 850 Gold in Scholarly Merchant Bazaar

### Stat Bonuses
$$\text{Recall Power Bonus} = +45$$
$$\text{Critical Rate Bonus} = +15\%$$

### Audio Synthesis & Acoustic Specifications
1. **Harmonic Oscillators:** Dual detuned sawtooth waves ($\pm 4\text{ cents}$) with sub-octave sine reinforcement for deep cello acoustic warmth.
2. **Delayed Vibrato LFO:** $5.2\text{ Hz}$ frequency with a delayed onset swell ($250\text{ms} - 800\text{ms}$) simulating bowed acoustic strings.
3. **Formant Filtering:** Biquad lowpass filter tracking fundamental frequencies paired with a $450\text{ Hz}$ woody cello cavity peaking filter.
4. **Cathedral Reverb:** Algorithmic impulse convolution simulating a cavernous acoustic chamber with variable wet/dry mix ($0\% - 90\%$).
5. **Interactive Playability:** Real-time polyphonic and monophonic bowing mapped to D harmonic minor and D Dorian scales.

---

## 4. Code & Implementation Traceability
- **Audio Engine:** `src/lib/melancholyAudio.ts` (`MelancholyAudioEngine`)
- **Instrument Interface:** `src/components/MelancholyInstrumentModal.tsx`
- **Inventory & Shop Registration:** `apps/server/src/index.ts` lines 102–115 & `src/components/InventoryView.tsx`

---

## 5. Change History

### v1.0.0 — 2026-09-02
* **Author:** Audio & Systems Engineer
* **Summary:** Initial specification of the Requiem Viol dramatic melancholy instrument and audio synthesis engine.
* **Reason for Change:** User requested dramatic melancholy instrument support.
* **Related Issue:** AUDIO-101

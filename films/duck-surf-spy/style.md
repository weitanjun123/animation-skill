# Style bible: DuckTrader duck surfs the SPY wave (DuckTrader Reel house style)

This follows Tan's saved house style, the "VIX Spike" Reel from Oct 2026. It overrides any other reference.

- **Palette** (from `ducktrader-ig-bot` `lib/story.js`):
  - charcoal background `#1a1a1a` → `#0c0c0c`
  - gold `#D4AF37`, gold highlight `#F3D77A`
  - white `#F5F2EA`, grey `#CFC9BE`
  - red `#E53935`, used only for the loss and the risk
- **Type:** Bebas Neue for display (110–230 px) and Oswald SemiBold for UI and labels (28–60 px).
  - Dark stroke and drop shadow on every word.
  - Kept inside the safe area: 220 px at the top, 450 px at the bottom and 60 px at the sides.
- **Chart:** real SPY daily candles (Alpha Vantage, Jul 10 – Nov 30 2026) drawn as a giant gold wave.
  - Gold bodies, with a filled area under the close line and a foamy gold-white lip.
  - The candles past the crest turn red as they come in.
  - Price grid in $20 steps and month labels: the data stays readable.
- **Mascot:** Tan's own DuckTrader duck (`mascot.jpg` from `ducktrader-ig-bot`), cut out of its background.
  - It is used as-is, not redrawn.
  - It rides a drawn gold surfboard, tilting with the slope of the chart.
- **Light:** gold glow and rim light on the wave lip and the board, glowing spray particles, and a soft gold haze on charcoal.
- **Texture:** fine film grain (static) and floating gold dust drifting with parallax.
- **Motion:** snappy kinetic type with spring overshoot, slammed on 128 bpm beats.
  - The camera tracks the duck and shakes on the wipeout.
  - Whip pan to the lesson, then the duck rises and shrinks into the end card.
- **Sound:** a synthesised 128 bpm house beat with sub-hit slams, a riser into the crest, an impact, a splash and a downlifter on the wipeout, and a bell on the end card.

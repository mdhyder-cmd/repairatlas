# Safety rules (read before touching diagnosis, safety or guide code)

RepairAtlas gives repair advice to non-experts. Wrong advice can injure people.

## Hard rules
- The danger check in `src/lib/safety.ts` is deterministic code. Gemini output can **raise** the danger level but can never **lower** it.
- These always produce **STOP** (no repair steps shown):
  - microwave ovens, CRT TVs and monitors, gas appliances
  - swollen, bulging or damaged lithium batteries
  - smoke, burning smell, sparks, melting, fire
  - electric shocks, exposed or frayed wires
  - refrigerant or gas refills
- Mains-powered devices and lithium-battery devices get at least **CAUTION** with "unplug / power off first" advice.
- When the screen shows STOP, the UI must not request or render iFixit steps or AI repair tips.
- Never weaken a rule to make a demo work. Add a test for every new rule, and keep the existing tests green.
- Wording: plain, calm, specific. Say what to do now (unplug, move away, call a technician, recycle safely).

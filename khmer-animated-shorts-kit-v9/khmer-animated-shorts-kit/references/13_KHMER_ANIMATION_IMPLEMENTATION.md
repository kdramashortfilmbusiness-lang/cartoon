# Khmer Animation Implementation — Keep the world alive

## 1. Background must move
Do not make Cambodian locations as static backdrops. Every environment module should include a small, believable motion layer wherever it fits the scene:
- palm/banana/tree leaves sway gently in a consistent breeze;
- krama, awnings, curtains and hanging cloth move subtly;
- water, river and puddles have soft ripples;
- clouds drift slowly; sunlight/shadows shift softly when time-of-day changes;
- cooking steam/smoke drifts upward; dust appears only when a character or vehicle causes it;
- fans, flags and other moving props animate only when present and appropriate.

Aim for visible movement in most shots, but keep the background quieter than the hero action. A calm close-up may have only leaves or light moving. Do not animate every object at once.

## 2. Technical animation rules
- Follow the actual code architecture from the uploaded `code/` folder. In this kit, scene composition is driven by `set.tsx`, `stage.ts`, frame values and engine modules; do not assume there is a `backgrounds.js` file.
- Do not create `backgrounds.js` unless the current project's architecture genuinely uses it. Put background animation in the existing environment component/module that owns those objects.
- Use the supplied frame/time parameter (`f`) and deterministic functions such as `Math.sin(f * speed + phase)` for smooth loops. Do not use a fresh `Math.random()` value on every frame; that causes jitter/flicker.
- Make motion continuous at loop boundaries. Avoid abrupt transform jumps, popping, changing object counts or random brightness shifts.
- Keep animation independent from render resolution and stable at 30 fps.
- Any moving object that characters touch or collide with must still have correct solids/collision bounds for checkers.

## 3. Lighting and atmosphere
- Preserve the original Lite/Full rendering pipeline. Do not simulate motion by flashing exposure or changing global brightness randomly.
- Let the location determine atmosphere: warm midday, soft morning haze, late-afternoon amber, rainy grey, or blue evening.
- Animate sunlight/cloud shadow only subtly and with a stable time function. Keep faces and signs readable.
- Avoid exaggerated bloom, purple face shadows, milky haze and blown highlights; compare against `08_PREMIUM_LIGHT.md`.

## 4. Animation acceptance checklist
- [ ] At least one suitable background element moves naturally in most relevant shots.
- [ ] Tree/cloth/water/cloud motion has no jitter or popping.
- [ ] Motion loops smoothly or has a deliberate start/end.
- [ ] Background motion does not distract from the character or punchline.
- [ ] The character's krama, sleeves, hair and props do not intersect incorrectly.
- [ ] Collision/framing checks still pass.
- [ ] Preview contact sheets from the whole clip have been inspected.

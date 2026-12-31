# Khmer Environment Library — Build Specifications

**សំខាន់៖** ទីតាំងខាងក្រោមមិនទាន់មានជា reusable code assets នៅក្នុង kit ដើមទេ។ ឯកសារនេះជាប្លង់បង្កើត។ ពេល build រួច សូមចុះឈ្មោះផ្លូវ code, solids/collision bounds និង preview ក្នុង `ENVIRONMENTS.md`។

## 1. Khmer Market (Phsar)
- Main shapes: awnings, stall counters, crates, produce baskets, hanging signs, small stools and tarp roofs.
- Hero props: scale, ice box, fruit pile, fish tub, plastic bag, cash tray, price board.
- Motion: hanging tarp reacts to breeze; fan rotates; bag/cloth moves subtly; people cross background; small steam from hot food; fruit rolls only when story needs it.
- Keep signs readable and Khmer text texture baked with a Khmer-capable font.

## 2. Rural Cambodian Village
- Main shapes: raised wooden house, stairs, fence, yard, dirt path, rice field edge, palm/coconut/banana trees, water jar, washing area.
- Hero props: bicycle, motorbike, basket, rice pot, hammock, farm tools.
- Motion: leaves sway gently, cloth/krama flutters slightly, water ripples, dust only when someone moves, smoke/steam drifts naturally.
- Avoid turning every rural home into the same generic “stilt house”; use coherent local details.

## 3. Khmer School
- Main shapes: classroom, board, desks, benches, school gate, yard, shade tree.
- Props: bags, notebooks, chalk, lunch box, water bottle, bicycle rack.
- Motion: ceiling fan rotates; leaves move; papers flutter; characters move safely and naturally.

## 4. Cambodian City Street
- Main shapes: shopfronts, small sidewalks, street junction, awnings, electric wires, drainage, street lamps and a variety of low-rise/modern buildings.
- Props: motorbikes, tuk-tuk, delivery boxes, plastic chairs, signboards, food carts.
- Motion: wheels rotate only when vehicles move; background traffic loops should avoid collisions; awnings and tree leaves move lightly.
- Do not simply rename the 1930s Oklahoma buildings. New city geometry must reflect a Cambodian street reference.

## 5. Pagoda Grounds (Respectful Use)
- Main shapes: entrance, boundary wall, tree shade, tiled courtyard, temple hall/stupa only where researched and contextually correct.
- Keep sacred statues and religious objects separate from slapstick action. Do not use monks as comic punching bags or sacred imagery as disposable props.
- Build signs and architectural details from a researched regional reference; do not mix unrelated styles.

## 6. Angkor / Archaeological Landscape
- Main shapes: sandstone/laterite blocks, towers, causeways, trees and surrounding landscape based on a specific temple reference.
- Choose one named location per scene and research its actual architectural cues. A fantasy guardian may be inspired by broad Khmer motifs but must be clearly fictional, not presented as a real sacred figure.
- No damaging, climbing on or disrespectful use of ancient structures.

## 7. Tonle Sap / Waterfront
- Main shapes: river/lake horizon, dock, boat, houses or shop elements appropriate to the exact area.
- Research local arrangement before depicting floating homes or fishing work. Avoid reducing communities to visual stereotypes.

## Shared animation requirements
- Background motion should be subtle and continuous, not frozen: leaves sway, cloth reacts to breeze, water ripples, flags/awnings move, fan rotates, steam drifts, light changes softly.
- Motion must be stable and loop without popping. Avoid random jitter on every frame.
- Keep a performance budget: hero action first; background animation secondary.
- Add collision/solids for physical objects used by characters and run `06_CHECKS.md`.

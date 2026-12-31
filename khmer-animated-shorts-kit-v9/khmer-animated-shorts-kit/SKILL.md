---
name: khmer-animated-shorts-kit
description: Produce funny, original Khmer animated shorts with a Three.js + Remotion engine. The kit is a technical example only; every video gets newly designed characters, costumes, locations and props built for its story.
---

# Khmer Animated Shorts Kit

`MASTER_PROMPT_KHMER.md` ជាច្បាប់ផលិតចម្បង។ បើឯកសារណាផ្ទុយ ត្រូវតាម Master Prompt។

- **យកប្រើ**៖ `code/src/engine` (rig, camera, light, ink, checks) និង `_template` ជារចនាសម្ព័ន្ធ។
- **គ្រាន់តែសិក្សា**៖ `01_example`, `engine/kits/*`, តួអង្គ 13 ដែលមានស្រាប់, `library/`។
- **បង្កើតថ្មីរាល់វីដេអូ**៖ តួអង្គ សម្លៀកបំពាក់ ទីតាំង props ស្លាក។

## អាន
references 01, 02, 03, 04 (របៀបគូររូបរាង), 06, 08, 09, 10, 11, 12, 13 និង `code/CODE_README.md`។

## ដែនកំណត់ code បច្ចុប្បន្ន (ត្រូវដោះស្រាយ មិនមែនគេចវេះ)
- `Who` ជាបញ្ជីបិទ។ តួអង្គថ្មីត្រូវបន្ថែម ID ក្នុង `Who`, `LOOKS`, `SHAPES` ទាំង `chars/` និង `chars_full/`។
- Outfit មានតែ `suit | vest | overalls | dress | kid` និងក្បាលរាងមូល។ សំពត់ ក្រមា ឬសត្វ/រូបចម្លាក់ ត្រូវសរសេរកូដគូរបន្ថែម។ កុំប្រើអាវចាស់ជំនួស។
- ទីតាំងខ្មែរមិនទាន់មាន code ទេ។ សរសេរជា module ថ្មីក្នុង folder វីដេអូ។

## v3
`code/src/videos/02_still_test` is a quality example only. Never cast or reuse it.

## v6
Reuse `engine/kits/khmer` for scenery and vehicles (this replaces the earlier "build every set from zero" rule). Shots: `engine/camera/shots.ts`. Motions: `engine/core/motions.ts`. Example: `videos/03_motion_demo` (study only).

## v7
Read `references/14_LEARN_AND_CREATE.md`: study the examples, then create new locations and motions for each story.

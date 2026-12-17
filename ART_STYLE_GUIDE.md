# Satyanweshi — Art & UI Style Guide

This is the visual reference for all later phases. Keep future assets visually compatible with the current title screen, study background, Byomkesh portrait, prologue scene, estate map and evidence desk.

## Core style

- Hand-drawn Bengali storybook illustration.
- Confident but slightly irregular dark-ink contour lines.
- Watercolour washes, pencil texture and visible aged-paper grain.
- Period atmosphere: 1940s Calcutta and Bengal; wood, cane, brass, old books, paper, rain, plants and colonial-era architecture.
- Character faces should look expressive and human, not glossy or exaggerated.
- Backgrounds should be painterly and detailed, but leave enough quiet space for dialogue UI.

## Avoid

- Photorealism and 3D renders.
- Glossy contemporary anime styling.
- Neon colours, glassmorphism and futuristic HUDs.
- Perfectly smooth vector outlines.
- Modern objects, clothing, vehicles or architecture in 1940s scenes.
- Random generated text inside artwork. Add titles and UI labels in HTML instead.

## Locked palette

| Token | Hex | Use |
|---|---|---|
| Paper | `#EAD9B7` | Main parchment panels |
| Paper light | `#F5E8CE` | Reading surfaces |
| Ink | `#241D19` | Main dark text and backgrounds |
| Maroon | `#74302F` | Primary actions and chapter accents |
| Ochre | `#BD9557` | Highlights, rules and small ornaments |
| Rust | `#A65D3D` | Warm secondary accents |
| Indigo | `#2B3E43` | Rain, shadows and cool contrast |
| Botanical green | `#59694D` | Plants and subtle status accents |

## Typography

- Display and chapter titles: **Cormorant Garamond**.
- Body copy and Bengali text: **Hind Siliguri**.
- Use readable sizes and generous line spacing. Do not use decorative Bengali lettering for long paragraphs.
- If web fonts cannot load, use the CSS fallback fonts already defined in `src/styles.css`.

## Character consistency

- Byomkesh: young Bengali gentleman, wavy dark hair, round spectacles, cream traditional clothing and a brown shawl in the current illustrated interpretation. Keep face shape, hair, glasses and clothing consistent.
- Ajit: moustached Bengali companion, understated period clothing, usually with a notebook.
- Nishanath Sen: older Bengali gentleman with greying hair and moustache, traditional clothing, dignified but worried expression.

Do not change character designs between location scenes. Reuse approved sprites wherever possible.

## Reusable image prompt prefix

Use this style prefix for future background, sprite and clue illustrations, then add the subject and composition:

> Hand-drawn Bengali vintage storybook illustration set in 1940s Bengal, expressive ink outlines with slight natural imperfections, delicate watercolor washes, pencil texture and aged cream paper grain; restrained palette of sepia, warm ochre, terracotta-maroon, muted indigo and botanical green; atmospheric, literary and human; painterly but legible; no photorealism, no 3D, no glossy anime, no neon, no text, no watermark.

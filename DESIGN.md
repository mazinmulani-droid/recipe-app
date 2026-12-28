# Recipe app design

Style reference: [sweetgreen on Refero](https://styles.refero.design/style/d91841cf-c717-43ef-97a2-400778fa6e1a). We borrow its colours and rules, not its logo, fonts or pictures.

**Idea:** cream paper and deep green, so the food photos bring the colour.

**Where the colours live:** `mobile/constants/colors.js` (the `farm` theme). Change the last line to switch themes.

| Use | Colour |
|---|---|
| Page | `#F4F3E7` |
| Cards | `#FFFFFF` |
| Borders | `#D8E5D6` |
| Main text | `#0E150E` |
| Quiet text | `#66695F` |
| Buttons and chosen items | `#00473C` |

## Rules

- One green for every button and icon, with no mixed colours on icons.
- Photos fill their card.

## What we changed from the reference

sweetgreen also uses a bright lime button. We leave it out, because our buttons have white text and it would be hard to read.

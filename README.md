# dermscores

**English** | [Português (Brasil)](README.pt-BR.md)

Tested, dependency-free calculators for dermatology severity scores.

Written in TypeScript, maintained by a board-certified dermatologist, and tested against worked examples. Each function returns the score together with the published reference it implements.

> **Status:** early version (0.1). PASI and EASI are available. See the roadmap below.

## Install

```bash
npm install dermscores
```

## Usage

### PASI (psoriasis)

```ts
import { pasi, areaScoreFromPercent } from "dermscores";

const result = pasi({
  head:       { erythema: 2, induration: 2, desquamation: 2, area: areaScoreFromPercent(15) },
  upperLimbs: { erythema: 3, induration: 2, desquamation: 2, area: 3 },
  trunk:      { erythema: 2, induration: 3, desquamation: 2, area: 4 },
  lowerLimbs: { erythema: 3, induration: 3, desquamation: 3, area: 5 },
});

result.score;   // 31.8
result.regions; // { head: 1.2, upperLimbs: 4.2, trunk: 8.4, lowerLimbs: 18 }
```

### EASI (atopic dermatitis)

```ts
import { easi } from "dermscores";

const result = easi({
  ageGroup: "8-and-over", // required: or "under-8" (0 to 7 years) for paediatric weights
  headNeck:   { erythema: 2, edemaPapulation: 1, excoriation: 2, lichenification: 1, area: 2 },
  upperLimbs: { erythema: 2, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 3 },
  trunk:      { erythema: 1, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 2 },
  lowerLimbs: { erythema: 2, edemaPapulation: 2, excoriation: 2, lichenification: 2, area: 4 },
});

result.score; // 19.4
result.band;  // "moderate"
```

### Response to treatment (PASI 75/90/100, EASI 75)

```ts
import { percentImprovement, achievedResponse } from "dermscores";

percentImprovement(20, 5);    // 75
achievedResponse(20, 5, 75);  // true  (PASI 75)
achievedResponse(20, 5, 90);  // false (PASI 90)
```

`percentImprovement` is rounded to one decimal place for display, but `achievedResponse` decides on the exact, unrounded improvement. For example, going from 20.1 to 5.03 is a 74.97% improvement: it is shown as 75 but does **not** count as PASI 75. This is deliberate, so a patient is never classified as a responder by rounding.

Invalid inputs throw a `ScoreInputError` naming the field that is out of range.

## What is implemented

| Score | Disease | Range | Reference |
| --- | --- | --- | --- |
| PASI | Psoriasis | 0-72 | Fredriksson & Pettersson, Dermatologica 1978 |
| EASI | Atopic dermatitis | 0-72 | Hanifin et al., Exp Dermatol 2001 |
| EASI severity strata | Atopic dermatitis | - | Leshem et al., Br J Dermatol 2015 |

## Roadmap

- BSA and PGA x BSA
- SCORAD
- IHS4, Hurley staging and HiSCR
- Python package

Patient-reported questionnaires whose wording is under copyright will only be added in a way that respects their licence terms.

## Disclaimer

This library is a calculation aid for clinicians, researchers and developers. It is not a medical device, does not provide medical advice, and does not replace clinical judgement. Always check results against the original publications before using them in patient care or research.

## Contributing

Corrections and new scores are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT

---

**Em português:** biblioteca aberta com calculadoras de escores dermatológicos (PASI, EASI e outros em breve), mantida por dermatologista. É uma ferramenta de apoio e não substitui o julgamento clínico.

# dermscores

[English](README.md) | **Português (Brasil)**

Calculadoras testadas e sem dependências para escores de gravidade em dermatologia.

Escrita em TypeScript, mantida por um dermatologista com título de especialista e testada com exemplos resolvidos. Cada função devolve o escore junto com a referência publicada que ela implementa.

> **Situação:** versão inicial (0.1). PASI e EASI estão disponíveis. Veja o roteiro abaixo.

## Instalação

```bash
npm install dermscores
```

## Uso

### PASI (psoríase)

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

### EASI (dermatite atópica)

```ts
import { easi } from "dermscores";

const result = easi({
  ageGroup: "8-and-over", // obrigatório: ou "under-8" (0 a 7 anos) para os pesos pediátricos
  headNeck:   { erythema: 2, edemaPapulation: 1, excoriation: 2, lichenification: 1, area: 2 },
  upperLimbs: { erythema: 2, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 3 },
  trunk:      { erythema: 1, edemaPapulation: 1, excoriation: 1, lichenification: 1, area: 2 },
  lowerLimbs: { erythema: 2, edemaPapulation: 2, excoriation: 2, lichenification: 2, area: 4 },
});

result.score; // 19.4
result.band;  // "moderate"
```

### Resposta ao tratamento (PASI 75/90/100, EASI 75)

```ts
import { percentImprovement, achievedResponse } from "dermscores";

percentImprovement(20, 5);    // 75
achievedResponse(20, 5, 75);  // true  (PASI 75)
achievedResponse(20, 5, 90);  // false (PASI 90)
```

`percentImprovement` é arredondado para uma casa decimal para exibição, mas `achievedResponse` decide pela melhora exata, sem arredondar. Por exemplo, ir de 20,1 para 5,03 é uma melhora de 74,97%: ela aparece como 75, mas **não** conta como PASI 75. Isso é proposital, para que nenhum paciente seja classificado como respondedor por causa de arredondamento.

Entradas inválidas lançam um `ScoreInputError` que indica o campo fora da faixa.

## O que está implementado

| Escore | Doença | Faixa | Referência |
| --- | --- | --- | --- |
| PASI | Psoríase | 0-72 | Fredriksson & Pettersson, Dermatologica 1978 |
| EASI | Dermatite atópica | 0-72 | Hanifin et al., Exp Dermatol 2001 |
| Faixas de gravidade do EASI | Dermatite atópica | - | Leshem et al., Br J Dermatol 2015 |

## Roteiro

- BSA e PGA x BSA
- SCORAD
- IHS4, estadiamento de Hurley e HiSCR
- Pacote em Python

Questionários respondidos pelo paciente cujo texto é protegido por direitos autorais só serão adicionados de forma que respeite os termos da licença de cada um.

## Aviso

Esta biblioteca é uma ferramenta de apoio ao cálculo para médicos, pesquisadores e desenvolvedores. Ela não é um dispositivo médico, não fornece aconselhamento médico e não substitui o julgamento clínico. Sempre confira os resultados com as publicações originais antes de usá-los no cuidado de pacientes ou em pesquisa.

## Como contribuir

Correções e novos escores são bem-vindos. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês).

## Licença

MIT

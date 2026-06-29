# DigitSpin — Contador Mecânico de Prismas

Simulador interativo de contador mecânico de rolos (odómetro), com suporte a múltiplas bases numéricas, renderização 3D CSS, lâmpadas de intensidade proporcional e efeitos de ruído térmico.

Desenvolvido por **Prof. Afonso Miguel** — [Canal YouTube](https://www.youtube.com/@afmiguel)

---

## Demonstração rápida

Abra diretamente no browser — não requer servidor, instalação ou dependências:

```
digitspin/index.html
```

---

## Funcionalidades

### Contagem em qualquer base numérica
- Base configurável de **2 a 20** símbolos.
- O número de dígitos é calculado automaticamente para cobrir pelo menos o valor 999 na base escolhida.
- Os símbolos seguem a convenção `0–9` e depois `A–J` (hexadecimal inclui `A–F`).

### Prisma 3D por dígito
- Cada dígito é modelado como um **prisma rotativo** (`N` faces = `N` símbolos) renderizado com CSS `transform-style: preserve-3d`.
- A rotação do prisma é animada via `transform: rotateX(deg)` com transição configurável (`--transition-speed`, padrão 0,5 s).
- O raio do prisma é calculado geometricamente: `r = (faceHeight/2) / tan(π/N)`, garantindo que as faces fiquem tangentes entre si.
- Em **base 2** (flip-flop), o segundo plano é posicionado a 180° sem translação Z, evitando artefactos de Z-fighting.

### Escalonamento automático
- A largura e altura ideais de cada face são 75 × 100 px.
- Se o total de dígitos × largura exceder 450 px, as faces são reduzidas proporcionalmente até um mínimo de 35% da dimensão ideal.
- As variáveis CSS `--face-width` e `--face-height` são atualizadas em tempo real via `rootStyle.setProperty`.

### Botões de controlo

| Botão | Cor | Função |
|---|---|---|
| **Incrementar** / Increment | Azul | Avança o contador um passo |
| **Rand** | Verde | Sorteia um valor aleatório entre 1 e BASE^N − 1 e anima a contagem até lá |
| **Reset** | Vermelho | Volta todos os dígitos a zero sem animação |

Durante a animação **Rand**, todos os botões ficam desabilitados.

### Perspectiva 3D
- Checkbox **Perspectiva** aplica `transform: rotateY(-20deg)` ao `display-area`, revelando a profundidade dos prismas.
- Com perspectiva activa, o `overflow: hidden` das cenas é removido (`.scene-clipped`) e o `backface-visibility: hidden` é desactivado, expondo todas as faces visíveis.
- Automaticamente desabilitado em **base 2** (onde os prismas são planos).
- Incompatível com Lâmpadas: ao activar Perspectiva, as lâmpadas e o ruído são forçosamente desligados.

### Lâmpadas de intensidade
- Checkbox **Lâmpadas** / Lamps mostra uma fila de lâmpadas incandescentes por baixo dos dígitos.
- Cada lâmpada é um **SVG programático** (criado via `createElementNS`) com três camadas:
  - Camada *dim* — corpo escuro da lâmpada (apagada).
  - Camada *brilho* — sobreposição amarelo-branco (`#FFFFF0`) com realce especular; opacidade controlada por JS.
  - Camada *contactos/rosca* — três barras horizontais e uma elipse, em cinzento metálico (`#6E6E6E`).
- O brilho de cada lâmpada é **proporcional ao valor do dígito** correspondente, com **compensação logarítmica** (gamma 2.2) para que a variação percebida pelo olho humano seja linear:

  ```
  intensity = (symbolIndex / maxVal) ^ (1 / 2.2)
  ```

- Piso mínimo de **12 % de opacidade** para qualquer valor não-zero, garantindo visibilidade em todas as bases.
- O brilho máximo adiciona um efeito `drop-shadow` duplo (amarelo-claro + âmbar) ao SVG.
- Lâmpadas apagadas (dígito = 0) têm opacidade exatamente zero.

### Ruído térmico
- Checkbox **Ruído** / Noise (disponível apenas quando Lâmpadas estiver activo).
- Quatro vezes por segundo, cada lâmpada activa recebe um desvio aleatório de **±10 %** de brilho, simulando agitação térmica do filamento.
- Lâmpadas no estado zero (dígito = 0) não recebem ruído e permanecem apagadas.

### Valor decimal por extenso
- Exibe o valor actual do contador em **numerais por extenso**, em português ou inglês.
- Cobre o intervalo **0 a 9 999** (valor máximo possível: base 20, N dígitos ≈ 7 999).
- A caixa tem altura fixa de **120 px** e clamp de 3 linhas para acomodar os valores mais longos (ex.: *"quatro mil e quatrocentos e quarenta e quatro"*).

### Internacionalização
- Suporte a **Português (pt-BR)** e **Inglês (en-US)**, alternado via bandeiras clicáveis no topo.
- Todos os textos de UI são traduzidos por um sistema de chaves `data-i18n`.

---

## Estrutura do ficheiro

O projeto é um **único ficheiro HTML auto-contido** sem dependências externas.

```
index.html
├── <style>          CSS (variáveis, layout, prismas, botões, lâmpadas)
├── <body>           HTML estrutural
│   ├── .language-selector   Seletor de idioma (bandeiras)
│   ├── h1                   Título traduzível
│   ├── .main-content-row
│   │   ├── .prism-display-panel
│   │   │   ├── #display-area      Contém os N .scene com prismas 3D
│   │   │   └── #lamp-row          Fila de lâmpadas SVG (fora do contexto 3D)
│   │   └── .controls-and-value-panel
│   │       ├── Base input
│   │       ├── .decimal-display   Valor decimal + extenso (altura fixa)
│   │       ├── .button-row        Incrementar | Rand | Reset
│   │       └── checkboxes         Perspectiva | Lâmpadas | Ruído
│   └── .footer
└── <script>         JavaScript (sem frameworks)
```

---

## Arquitetura JavaScript

### Estado global

| Variável | Tipo | Descrição |
|---|---|---|
| `currentNumFaces` | `number` | Base numérica actual (2–20) |
| `currentNumDigits` | `number` | Número de dígitos do contador |
| `angleDeg` | `number` | Ângulo entre faces (360 / base) |
| `prismStates[]` | `{rotation, symbolIndex}[]` | Rotação acumulada e símbolo visível por dígito |
| `lampBulbElements[]` | `SVGGElement[]` | Referências directas à camada de brilho SVG |
| `lampSvgElements[]` | `SVGSVGElement[]` | Referências directas ao elemento `<svg>` por dígito |
| `noiseOffsets[]` | `number[]` | Desvio de ruído actual (−0,1 a +0,1) por dígito |
| `noiseIntervalId` | `number\|null` | ID do `setInterval` de ruído térmico |
| `isRandRunning` | `boolean` | Impede interacções durante animação Rand |

### Funções principais

| Função | Descrição |
|---|---|
| `setupPrisms(n)` | Recria todos os elementos DOM do contador para a base `n`; calcula escala, raio, estados iniciais, e cria SVGs das lâmpadas |
| `performIncrement()` | Avança o contador um passo com carry propagation (dígito 0 → dígito 1 → … ) |
| `startRandAnimation(steps)` | Distribui `steps` incrementos em ~1,5 s (40 ms/tick, max 37 ticks); desabilita botões durante a execução |
| `resetCounter()` | Zera todos os dígitos e reinicia as animações sem transição |
| `updateLamps()` | Recalcula opacidade e `drop-shadow` de cada lâmpada com base em `prismStates` e `noiseOffsets` |
| `tickNoise()` | Gera novos desvios aleatórios para `noiseOffsets` e chama `updateLamps()` |
| `computeLampIntensity(idx, max)` | Aplica gamma 2.2: `(idx/max)^(1/2.2)` |
| `updateDecimalDisplay()` | Calcula o valor decimal actual e chama a função de extenso do idioma activo |
| `updateUIText(lang)` | Percorre todos os elementos `[data-i18n]` e actualiza os textos |
| `numeroParaExtensoPT(n)` | Converte 0–9 999 para extenso em português |
| `numberToWordsEN(n)` | Converte 0–9 999 para extenso em inglês |

### Animação Rand — detalhe

```
totalSteps  = Math.floor(Math.random() * maxValue) + 1
perTick     = Math.ceil(totalSteps / 37)   // 37 ticks ≈ 1.5 s a 40 ms/tick
```

Durante a animação, `--transition-speed` é sobrescrita para `40ms` via `rootStyle.setProperty`, fazendo os prismas girarem visivelmente rápido. Ao terminar, a propriedade é removida e o valor padrão de `0.5s` do CSS é restaurado.

---

## Variáveis CSS configuráveis

| Variável | Padrão | Descrição |
|---|---|---|
| `--ideal-face-width` | `75px` | Largura de referência de cada face |
| `--ideal-face-height` | `100px` | Altura de referência de cada face |
| `--face-width` | dinâmico | Largura actual (ajustada pelo escalonamento) |
| `--face-height` | dinâmico | Altura actual |
| `--radius` | dinâmico | Raio do prisma em px |
| `--transition-speed` | `0.5s` | Duração da animação de rotação do prisma |
| `--view-rotate-speed` | `0.4s` | Duração da animação de perspectiva |
| `--prism-color` | `rgba(50,50,50,0.9)` | Cor de fundo das faces |
| `--border-color` | `rgb(20,20,20)` | Cor das bordas das faces |
| `--text-color` | `white` | Cor dos símbolos |
| `--indicator-color` | `rgb(182,1,1)` | Cor do ponto indicador no dígito máximo |

---

## Notas técnicas

### Por que `lamp-row` está fora do `display-area`?
O `display-area` usa `transform-style: preserve-3d`. Qualquer elemento dentro desse contexto pode sofrer Z-fighting com as faces dos prismas. Ao colocar `#lamp-row` como elemento irmão (fora do contexto 3D), as lâmpadas renderizam sempre sobre os prismas, independentemente do ângulo de perspectiva.

### Por que os SVGs são criados via `createElementNS`?
SVG criado via `innerHTML` em elementos `createElementNS` pode ter filhos não acessíveis por `getElementById` em alguns browsers. A criação programática com referências directas guardadas em `lampBulbElements[]` e `lampSvgElements[]` é a abordagem robusta.

### Por que o padding das lâmpadas é definido em JS e não em CSS `%`?
`padding: %` em CSS é relativo à **largura do bloco contentor** (`lamp-row`, ~450 px), não à largura do próprio elemento. Em base 2 com 10 dígitos, `4% × 450 px = 18 px` por lado num wrapper de ~37 px — área útil ≈ 1 px. O cálculo em JS usa `Math.max(2, Math.round(actualFaceWidth * 0.05))` px, que é sempre proporcional ao wrapper.

### Compensação de gamma nas lâmpadas
A visão humana não é linear: percebemos metade do brilho quando a intensidade física é ≈10 % do máximo. Para que a transição entre 0 e o máximo pareça uniforme ao olho, aplica-se a inversa da curva de potência da visão (gamma ≈ 2,2):

```
intensidade_percebida_linear = (valor / max) ^ (1/2.2)  ≈  (valor / max) ^ 0.4545
```

---

## Compatibilidade

Funciona em qualquer browser moderno com suporte a:
- CSS `transform-style: preserve-3d`
- CSS `filter: drop-shadow()`
- SVG inline via DOM (`createElementNS`)
- `setInterval` / `clearInterval`

Não requer JavaScript ES6+ transpilado — usa apenas funcionalidades nativas disponíveis desde 2016+.

---

## Licença

Projeto educacional de uso livre. Créditos ao autor apreciados.

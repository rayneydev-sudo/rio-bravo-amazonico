# A margem voltou — e a mata aprendeu a ficar em silêncio

Rodada de 2 de janeiro de 2027. Duas correções: a beira do rio que nunca aparecia e a
mistura sonora que estava poluída.

## 1. Por que só a mata aparecia

A função que decide se uma peça da margem está na tela tinha o **sinal trocado**:

```js
const livre=(z,meio)=>{ … const dc = z - camera.position.z;
  if(dc<=-8 || dc>scene.fog.far+6) return false;   // antes
  …
```

A câmera fica em **z = +10,5** olhando para **z negativo**. Uma casa a 30 m à frente tem
`dc = −32,5`, então `dc <= −8` era verdadeiro e a casa era escondida. O teste não filtrava o
que ficava para trás: **escondia tudo o que estava à frente**.

Agora:

```js
if(dc>8 || dc<-Math.min(scene.fog.far*.42,70)) return false;
```

Ou seja: esconde o que passou para trás da câmera (`dc > 8`) e o que está além de ~70 m.
Voltaram a aparecer **casas com palafita, canoa e morador**, capim, aningá, açaí, embaúba,
sumaúma, cipós, **vitórias-régias com flor**, **garças, tuiuiús e araras**, capivaras,
preguiças, macacos e ariranhas.

Sonda `teste.beira()` (nova) confirma: 2 cópias de margem, **1–2 casas** e **14–16 bichos de
beira** visíveis ao mesmo tempo em viagem — antes eram zero.

## 2. O custo disso, e o que foi fundido

Beira visível custa chamadas de desenho, e o aparelho alvo é um celular intermediário. Três
cortes:

| Mudança | Efeito |
|---|---|
| A beira inteira **fora do espelho da água** | o reflexo redesenha a cena toda; a margem não acrescenta nada a ele |
| Margem **fundida**: uma malha por material por lado, em duas cópias que fecham o laço de 189 m | de ~180 malhas para ~40 por lado |
| **Casas fundidas**: uma malha por material (tábuas, parede, telhado, janela) | de ~30 caixinhas para 4 malhas por casa |
| Bicho e casa só até **70 m** | o que está além já está dentro da névoa |

Medido com `teste.medir()` (inclui o passe do reflexo): **~860 desenhos e ~1,0 M de triângulos**
em viagem, contra ~300 e ~0,5 M antes — o dobro, que é o preço de a margem existir. A
calibragem automática continua caindo em "leve" no aparelho intermediário.

## 3. O silêncio

Antes eram **quatro camadas contínuas** tocando juntas, mais um bicho a cada 2–6 s, sem
limite de sobreposição.

| Camada | Antes | Agora |
|---|---|---|
| paisagem da mata | 0,42 | **0,30** de dia · 0,26 à tarde · **0,20 à noite** |
| rio | 0,30 | **0,18** |
| chuva | até 0,55 | só acima de 20% de chuva, até **0,40** |
| motor | 0,30–0,55 | ×(0,4 + 0,6 × velocidade) — **parado, quase mudo** |
| bichos | 1 a cada 2–6 s, sobrepostos | **38% dos sorteios não tocam nada**, pausa de 6–18 s depois de um canto, e **nunca dois ao mesmo tempo**; à noite quase o dobro de intervalo |
| voadeira passando | a cada 48–120 s | a cada **95–205 s** |

E entrou o que faltava para soar natural: **abrir espaço**. Quando um bicho canta por perto, a
paisagem cai para 55% do volume em 0,12 s e volta em ~1,5 s — é o "a mata inteira parou para
ouvir" que dá a sensação de silêncio, mesmo com o colchão tocando.

## 4. Verificação

`teste-headless` ✓ · `teste-sons` (73 sons, sem NaN/estouro/silêncio) ✓ · `auditar` ✓ ·
`validar-html` ✓ · `teste-layout` ✓ · `teste-saves` ✓ · `teste-falhas` ✓

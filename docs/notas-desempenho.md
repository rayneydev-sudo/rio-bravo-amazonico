# Desempenho: onde estava o peso (e o que caiu)

Rodada de 2 de janeiro de 2027. Antes de otimizar, foi preciso **medir direito** — a medida
que eu vinha usando estava errada.

## 1. A medida mentia

`teste.medir()` lia `renderer.info` depois de um quadro, mas o three **zera os contadores a
cada `render()`**. Como o espelho da água e a sombra rodam *dentro* do quadro, cada um deles
zerava a conta: o número final era um pedaço arbitrário do trabalho, não o total. Era por isso
que o mesmo jogo aparecia com 533, 649 ou 763 desenhos em medições seguidas.

Agora o `renderer.info` não zera sozinho: ele é zerado **uma vez por quadro**, antes do
render, e acumula sombra + reflexo + cena. Sonda nova `teste.media(1)` … `teste.media(0)`
devolve a média de desenhos e triângulos por quadro. A partir daqui, todo número é honesto.

## 2. A flor de vitória-régia custava 54% da margem

Varrendo a margem material por material (`teste.margem()`), o maior peso não era a mata, nem a
casa, nem o açaí: era a **flor de vitória-régia**.

Cada pétala — **5 cm de diâmetro** — era uma esfera de 520 triângulos. Eram 90 pétalas por
margem, mais as bagas de açaí na mesma esfera:

| Peça | Antes | Agora |
|---|---|---|
| flor (5 cm) | 46.800 triângulos | **5.040** |
| baga de açaí (14 cm) | 18.720 triângulos | **1.296** |
| margem inteira (uma peça) | 87.356 triângulos | **28.172** |

Trocar a esfera de 20×14 por uma de 7×5 (e a baga por 6×4) não muda nada a 5 cm de distância.

## 3. O espelho da água em quadro alternado

O reflexo desenha a cena inteira de novo a cada quadro. Agora ele roda **em quadro alternado**
(1 em 4 quando o aparelho aperta): a água já está sempre em movimento e ninguém nota um quadro
de atraso.

## 4. Resultado

Média por quadro, medida com `teste.media`, com reflexo e sombra incluídos:

| | Triângulos | Desenhos |
|---|---|---|
| Antes | ~1.010.000 | ~786 |
| Depois | **~770.000** | **~763** |
| Depois, com o reflexo em 1 a cada 2 | **~702.000** | **~751** |

**−30% de triângulos** sem tirar uma única peça da paisagem.

## 5. A mata não carrega atrasada

Era o que faltava confirmar do seu recado ("a mata das beiras carrega depois"). Medido do
primeiro segundo em diante: **830 árvores, 78.132 triângulos, 31 desenhos** — e assim fica. Não
havia atraso nenhum: o que carregava tarde era a margem, por causa do `livre()` com o sinal
trocado, já corrigido.

## 6. O que sobrou no caminho

O maior peso isolado agora é o **barco do jogador** (155 mil triângulos em 193 malhas, porque
cada cor do casco é um material próprio). Fundir as cores em uma malha só com cor por vértice
tiraria umas 70 chamadas de desenho — vale, mas é mexer no que a câmera vê de mais perto, então
fica para uma rodada em que dê para conferir no olho.

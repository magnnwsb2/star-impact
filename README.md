# Star Impact

Projeto Unidade 3 - jogo de combate espacial inspirado no clássico Space Impact, desenvolvido em JavaScript com Programação Orientada a Objetos.

## Como jogar

Acesse [Star Impact](https://magnnwsb2.github.io/star-impact/).

- Setas ou WASD: movimentar a nave.
- Espaço: disparar (mantenha pressionado).
- P ou Esc: pausar/continuar.
- Controles na tela também permitem jogar por toque.

A nave começa com tiro normal ilimitado. Colete os itens R (rápida), L (laser), M (míssil), 3 (tripla) e P (plasma) para substituir a arma principal durante 12 segundos. Um novo item substitui imediatamente o anterior. Ao acabar o tempo, a nave volta ao tiro normal. Não existem armas secundárias.

Os demais itens recuperam 25 HP, concedem escudo por sete segundos ou acrescentam um coração (até sete). Cinco corações representam 100 HP; a barra de vida mostra a quantidade restante.

Derrote os oito chefes, desviando dos inimigos e terrenos. Cada fase começa com uma tela preta de identificação por dois segundos e termina com a nave saindo automaticamente pela direita. Cada item rende 50 pontos, cada fase concluída rende 500 pontos e os inimigos rendem pontos próprios. O ranking Top Scores guarda as dez melhores partidas neste navegador. Ao superar o recorde anterior após o oitavo chefe, uma fase bônus de 20 segundos é desbloqueada.

## Organização

- Entidade: classe base com posição e dimensões.
- Nave: movimentação, vida e arma principal.
- SpriteNave: pixel art original, propulsor animado, inclinação visual e detalhes do casco.
- SpritePiranha: primeiro chefe em pixel art original de 56 x 43 pixels, com mandíbula, cauda animada e marcas de dano.
- Inimigo / InimigoEspecial: inimigos e chefes.
- Projetil e Armas: tiros comuns, laser, míssil e plasma.
- PowerUp: itens coletáveis.
- Colisor: três métodos estáticos para colisão retangular, limites e saída de tela.
- Jogo: estados, fases, pontuação e colisões.
- Fases, Terreno e Cenario: configuração e desenho dos ambientes.
- Ranking: melhores partidas locais.
- main.js: entrada do jogo e controles.

## Orientação a objetos

Nave, Inimigo, Projetil e PowerUp herdam de Entidade e chamam super() em seus construtores. InimigoEspecial herda de Inimigo e sobrescreve atualizar(), atirar() e desenhar(). Laser, Missil e Plasma herdam de Projetil. As classes filhas possuem atributos próprios. Nave, Inimigo, Projetil e PowerUp têm atributos privados acessados por getters e setters. Colisor fornece três métodos estáticos.

## Execução local

Execute `python -m http.server 8000` na pasta do projeto e abra http://localhost:8000. Não há dependências de execução. Para testes com Node.js 20 ou superior, use `npm test`.

## Tecnologias

HTML, CSS, JavaScript, Canvas API e armazenamento local. Referência de jogabilidade: [Space-Impact-Web](https://github.com/sidsinr/Space-Impact-Web). Desenhos e implementação próprios.

## Inimigos (v4.3.0)
Verde: 2 unidades; azul: 3; laranja: 5; vermelho: 7; mini boss dourado: 10. Cada tiro normal causa 1 unidade de dano. Os upgrades preservam a proporção de dano anterior (rápida 0,75; laser 4,5; míssil 5,5; tripla 1 por projétil; plasma 2,25). A vida do jogador permanece em HP. O mini boss chega aos 8 segundos junto das ondas, patrulha em quatro direções e alterna rajada tripla e tiro pesado direcionado. Chefes finais têm 50 a 85 unidades. A Piranha mede 128 x 96.

## Chefes e especiais (v4.7.0)
Designs aprovados: Escorpião A, Couraçado B, Medusa Astral B, Serpente B, Nave-mãe A com cores B, Kraken A, Medusa Biomecânica A. Sprites em matrizes 72 x 54, com animação e indicação de dano. O especial usa uma grade sorteada uma vez e aviso animado, com espaços livres de pelo menos 1,5 largura da nave. A Piranha derrotada cai em um prato durante a celebração. Tempos das ondas, vida e dano permanecem iguais.

## Polimento v4.8.0
Coletáveis pixel art; montanhas e cavernas em fatias de 10px com colisão correspondente; estruturas mecânicas detalhadas; efeitos Web Audio sintetizados com botão de som; corações por fase (1, 2, 2, 3, 3, 4, 4, 5) e celebração de 3,8s. Tempos de combate e vida máxima permanecem iguais.

## Animações de derrota v4.9.0
Todos os chefões têm cenas de derrota: Piranha no prato, Escorpião vira lagosta, Couraçado vira sucata, Medusa Astral vira sushi, Serpente se desmonta, Nave-mãe vira destroços, Kraken vira espetinhos e Medusa Biomecânica perde coroa e núcleo. As cenas são somente gráficas e usam os 3,8 segundos de celebração já existentes.

## Arte premium v5.0.0
Os sete conceitos aprovados foram recortados, isolados do fundo e convertidos em sprites indexados de até 139 x 112 pixels, com 63 cores opacas por paleta. A Nave-mãe mantém a estrutura A com tons violeta/dourado da B. Animações regionais, reatores pulsantes, desgaste e fragmentos usam os novos sprites. A Piranha ganhou textura detalhada de 112 x 86 com escamas, nervuras e reflexos. Sem mudanças de hitbox, vida, tempos ou regras. Recursos locais sem download de terceiros.

## Versão 5.1.0 — balanceamento final
Chefes ampliados de 170×130 a 225×170; vida 65,75,85,95,105,115,130,150. Colisão de contato com margem de 7% por lado e área integral para disparos. Oito arsenais exclusivos, mísseis teleguiados com velocidade e curva limitadas, ondas de 30 a 58 segundos, inimigos comuns ganham uma unidade de vida a cada dois setores. Celebração e especial de 10% preservados.

## Requisitos da Unidade 3
Jogo próprio em JavaScript OO: abertura e game over (index.html e main.js); herança de Entidade em Nave, Inimigo, Projetil e PowerUp, com atributos próprios e super(); três métodos estáticos em Colisor (verificar, limitar, foraDaTela); atributos privados #vida (Nave/Inimigo), #dano (Projetil) e #duracao (PowerUp), com getters e setters; colisões, penalidade, inimigos derrotáveis, pontuação e poderes em Jogo.js e PowerUp.js. GitHub Pages: https://magnnwsb2.github.io/star-impact/.

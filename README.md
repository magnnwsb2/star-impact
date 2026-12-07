# Star Impact

Projeto Unidade 3 - jogo de combate espacial inspirado no clássico Space Impact, desenvolvido em JavaScript com Programação Orientada a Objetos.

## Como jogar

Acesse [Star Impact](https://magnnwsb2.github.io/star-impact/), após a publicação no GitHub Pages.

- Setas ou WASD: movimentar a nave.
- Espaço: disparar (mantenha pressionado).
- P ou Esc: pausar/continuar.
- X: arma especial (laser ou míssil); 1 e 2 alternam a seleção.
- Munição especial inicial: 3; colete o item X para recuperar 2 cargas (máximo 6).
- Controles na tela também permitem jogar por toque.

Derrote os inimigos e o chefe de cada uma das oito fases. A nave possui 100 pontos de vida. Colisões com inimigos e seus tiros causam dano. Colete os itens de cura (+25), escudo (7 segundos) e tiro triplo (10 segundos). Cinco corações representam 100 HP, e o item de vida extra pode ampliar a capacidade até sete corações. A partida termina quando a vida chega a zero ou a campanha é concluída. Cada item rende 50 pontos, cada fase concluída rende 500 pontos e os inimigos rendem pontos próprios. O ranking Top Scores guarda as dez melhores partidas neste navegador. Ao superar o recorde anterior após o oitavo chefe, uma fase bônus de 20 segundos é desbloqueada (a primeira vitória também pode desbloqueá-la).

Os setores possuem cenário próprio. Nos setores com obstáculos, desvie do terreno: contato causa dano e interrompe o movimento. O laser perfura inimigos, e o míssil segue o alvo à frente.

Referência de jogabilidade: [Space-Impact-Web](https://github.com/sidsinr/Space-Impact-Web). Os desenhos e a implementação do Star Impact são próprios.

## Organização

- Entidade: classe base com posição e dimensões.
- Nave: movimentação, vida e disparo.
- Inimigo / InimigoEspecial: inimigos comuns e chefe, com comportamentos distintos.
- Projetil: movimento e dano dos tiros.
- Armas: classes Laser e Missil, com comportamentos próprios.
- Terreno: dimensões dos obstáculos de cenário.
- PowerUp: itens coletáveis.
- Colisor: métodos estáticos para colisão retangular, limites e saída de tela.
- Jogo: estados, fases, pontuação e colisões.
- Cenario: desenho do ambiente.
- Fases: nomes, padrões de ataque e atributos dos oito chefes.
- Ranking: registro local das dez melhores partidas.
- main.js: entrada do jogo e controles.

## Orientação a objetos

Nave, Inimigo, Projetil e PowerUp herdam de Entidade e chamam super() em seus construtores. InimigoEspecial herda de Inimigo e sobrescreve atualizar(), atirar() e desenhar(). Cada classe filha possui atributos próprios. Nave, Inimigo, Projetil e PowerUp possuem atributos privados (#vida, #dano ou #duracao) acessados por getters e setters. Colisor fornece três métodos estáticos.

## Execução local

Execute `python -m http.server 8000` na pasta do projeto e abra http://localhost:8000. Não há dependências de execução. Para executar os testes com Node.js 20 ou superior, use `npm test`.

## Tecnologias

HTML, CSS, JavaScript, Canvas API e armazenamento local do navegador. Os cenários e sprites são desenhados pelo próprio código.

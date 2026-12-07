# Star Impact

Projeto Unidade 3 - jogo de combate espacial inspirado no clássico Space Impact, desenvolvido em JavaScript com Programação Orientada a Objetos.

## Como jogar

Acesse [Star Impact](https://magnnwsb2.github.io/star-impact/), após a publicação no GitHub Pages.

- Setas ou WASD: movimentar a nave.
- Espaço: disparar (mantenha pressionado).
- P ou Esc: pausar/continuar.
- Controles na tela também permitem jogar por toque.

Derrote os inimigos e o chefe de cada uma das três fases. A nave possui 100 pontos de vida. Colisões com inimigos e seus tiros causam dano. Colete os itens de cura (+25), escudo (7 segundos) e tiro triplo (10 segundos). A partida termina quando a vida chega a zero ou o último chefe é derrotado.

## Organização

- Entidade: classe base com posição e dimensões.
- Nave: movimentação, vida e disparo.
- Inimigo / InimigoEspecial: inimigos comuns e chefe, com comportamentos distintos.
- Projetil: movimento e dano dos tiros.
- PowerUp: itens coletáveis.
- Colisor: métodos estáticos para colisão retangular, limites e saída de tela.
- Jogo: estados, fases, pontuação e colisões.
- Cenario: desenho do ambiente.
- main.js: entrada do jogo e controles.

## Orientação a objetos

Nave, Inimigo, Projetil e PowerUp herdam de Entidade e chamam super() em seus construtores. InimigoEspecial herda de Inimigo e sobrescreve atualizar(), atirar() e desenhar(). Cada classe filha possui atributos próprios. Nave, Inimigo, Projetil e PowerUp possuem atributos privados (#vida, #dano ou #duracao) acessados por getters e setters. Colisor fornece três métodos estáticos.

## Execução local

Execute `python -m http.server 8000` na pasta do projeto e abra http://localhost:8000. Não há dependências de execução. Para executar os testes com Node.js 20 ou superior, use `npm test`.

## Tecnologias

HTML, CSS, JavaScript, Canvas API e armazenamento local do navegador. Os cenários e sprites são desenhados pelo próprio código.

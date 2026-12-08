import { quadroPiranha, LARGURA_PIRANHA, ALTURA_PIRANHA } from '../js/SpritePiranha.js?v=4.2.1';
import { SPRITE_NAVE } from '../js/SpriteNave.js';
import { Laser, Missil, Plasma, ARMAS } from '../js/Armas.js';
import { Ranking } from '../js/Ranking.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Jogo } from '../js/Jogo.js?v=4.2.1';
import { Entidade, Colisor } from '../js/Entidade.js';
import { Nave } from '../js/Nave.js';
import { Inimigo, InimigoEspecial } from '../js/Inimigo.js?v=4.2.1';
import { Projetil } from '../js/Projetil.js';
import { PowerUp } from '../js/PowerUp.js';
test('herança, super e atributos privados com getters e setters',()=>{
  const n=new Nave(0,0),e=new Inimigo(0,0),p=new Projetil(0,0,1,0,20,'jogador');
  for(const o of [n,e,p,new PowerUp(0,0,'cura')])assert.ok(o instanceof Entidade);
  n.vida=140;assert.equal(n.vida,100);e.vida=5;assert.equal(e.vida,5);p.dano=-1;assert.equal(p.dano,0);
});
test('três métodos estáticos',()=>{
  assert.equal(Colisor.verificar(new Entidade(0,0,10,10),new Entidade(8,8,5,5)),true);
  assert.equal(Colisor.verificar(new Entidade(0,0,10,10),new Entidade(20,0,5,5)),false);
  assert.equal(Colisor.limitar(20,0,10),10);assert.equal(Colisor.foraDaTela(new Entidade(101,0,5,5),100,100),true);
});
test('colisão com inimigo reduz vida',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);j.inimigos=[new Inimigo(j.nave.x,j.nave.y)];j.verificarColisoes();
  assert.equal(j.nave.vida,85);assert.equal(j.inimigos[0].ativa,false);
});
test('projétil inimigo reduz vida e é consumido',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);const p=new Projetil(j.nave.x,j.nave.y,-10,0,10,'inimigo');j.projeteis=[p];j.verificarColisoes();
  assert.equal(j.nave.vida,90);assert.equal(p.ativa,false);
});
test('cura, escudo e tiro triplo coletáveis',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);j.nave.vida=50;
  j.poderes=['cura','escudo','triplo'].map(t=>new PowerUp(j.nave.x,j.nave.y,t));j.verificarColisoes();
  assert.equal(j.nave.vida,75);assert.equal(j.nave.escudo,7);assert.equal(j.nave.armaPrincipal,'triplo');assert.equal(j.nave.tempoArma,12);
  assert.ok(j.poderes.every(p=>!p.ativa));assert.equal(j.nave.receberDano(20),false);assert.equal(j.nave.atirar().length,3);
});
test('projétil derrota inimigo e concede pontos uma única vez',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);const e=new Inimigo(300,100);j.inimigos=[e];
  j.projeteis=[new Projetil(300,100,0,0,20,'jogador'),new Projetil(300,100,0,0,20,'jogador')];
  j.verificarColisoes();assert.equal(e.ativa,false);assert.equal(j.pontos,100);
});
test('inimigos simultâneos e chefe resistente',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);
  for(let i=0;i<60;i++)j.atualizar(.05);
  assert.ok(j.inimigos.length>=2);
  const e=new Inimigo(0,0),b=new InimigoEspecial(800,100,1);
  assert.ok(b.vida>e.vida);b.recarga=0;assert.equal(b.atirar().length,1);
});
test('menu, pausa, game over e reinício',()=>{
  const j=new Jogo();assert.equal(j.estado,'menu');j.iniciar();j.atualizar(2.1);j.alternarPausa();j.atualizar(1);assert.equal(j.tempo,0);
  j.alternarPausa();j.nave.vida=0;j.atualizar(.01);assert.equal(j.estado,'gameover');j.iniciar();j.atualizar(2.1);assert.equal(j.nave.vida,100);
});
test('oito chefes, fase bônus por recorde e vitória',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);const nomes=new Set();
  for(let f=1;f<=8;f++){
    j.tempoFase=16;j.atualizar(.01);assert.ok(j.chefe instanceof InimigoEspecial);
    nomes.add(j.chefe.nome);j.chefe.receberDano(10000);j.atualizar(.01);
    assert.equal(j.estado,'saida_fase');j.atualizar(4);assert.equal(j.estado,'intro_fase');j.atualizar(2.1);
    assert.equal(j.estado,'jogando');
  }
  assert.equal(nomes.size,8);assert.equal(j.fase,9);assert.equal(j.fasesSuperadas,8);
  j.tempoFase=20;j.atualizar(.01);assert.equal(j.estado,'saida_fase');j.atualizar(4);assert.equal(j.estado,'vitoria');
});
test('movimentação limitada e disparo com recarga',()=>{
  const n=new Nave(0,0);n.atualizar(1,new Set(['ArrowLeft','ArrowUp']),900,450);assert.equal(n.x,0);assert.equal(n.y,0);
  assert.equal(n.atirar().length,1);assert.equal(n.atirar().length,0);
});

test('laser equipado como arma principal atinge dois inimigos sem repetir dano',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);
  const y=j.nave.y+10;
  const a=new Inimigo(250,y,'tanque'),b=new InimigoEspecial(400,y,1);
  j.inimigos=[a,b];new PowerUp(0,0,'laser').aplicar(j.nave);j.projeteis=j.nave.atirar(j.largura);
  assert.ok(j.projeteis[0] instanceof Laser);assert.equal(j.nave.atirar(j.largura).length,0);
  j.verificarColisoes();assert.equal(a.ativa,false);const vida=b.vida;
  assert.equal(vida,b.vidaMaxima-90);j.verificarColisoes();assert.equal(b.vida,vida);
  j.projeteis[0].atualizar(.3);assert.equal(j.projeteis[0].ativa,false);
});
test('míssil equipado acompanha inimigo e expira',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);new PowerUp(0,0,'missil').aplicar(j.nave);
  const [m]=j.nave.atirar(j.largura),e=new Inimigo(400,50);
  assert.ok(m instanceof Missil);const y=m.y;m.atualizar(.1,[e]);assert.ok(m.y<y);
  j.nave.atualizar(12,new Set(),900,450);assert.equal(j.nave.armaPrincipal,'normal');
});
test('terreno causa dano e mantém a nave fora dos blocos',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);j.fase=2;j.nave.x=10;j.nave.y=430;
  j.verificarTerreno();assert.equal(j.nave.vida,90);assert.equal(j.nave.y,382);
  j.fase=1;j.nave.y=430;j.nave.invulneravel=0;j.verificarTerreno();assert.equal(j.nave.vida,90);
});

test('sem superar recorde a campanha termina sem bônus',()=>{
  const j=new Jogo();j.recorde=100000;j.iniciar();j.atualizar(2.1);j.fase=8;j.avancarFase();
  assert.equal(j.estado,'vitoria');assert.equal(j.fase,8);
});
test('vida extra aumenta a capacidade até sete corações',()=>{
  const n=new Nave(0,0);new PowerUp(0,0,'vida').aplicar(n);assert.equal(n.vida,120);
  n.ganharVida();n.ganharVida();assert.equal(n.vida,140);assert.equal(n.vidaMaxima,140);
});
test('coleta e fases concedem pontos uma única vez',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);j.poderes=[new PowerUp(j.nave.x,j.nave.y,'cura')];
  j.verificarColisoes();j.verificarColisoes();assert.equal(j.pontos,50);assert.equal(j.itensColetados,1);
  j.avancarFase();assert.equal(j.pontos,550);
});
test('ranking ordena e limita a dez partidas',()=>{
  let lista=[];for(let i=0;i<12;i++)lista=Ranking.adicionar(lista,i*10,1,'Game Over');
  assert.equal(lista.length,10);assert.equal(lista[0].pontos,110);assert.equal(lista[9].pontos,20);
});
test('perseguidor acompanha a nave',()=>{
  const j=new Jogo(),e=new Inimigo(700,50,'perseguidor',2);e.atualizar(.1,450,j.nave);
  assert.ok(e.y>50);
});

test('projéteis na fase bônus continuam em movimento e são removidos',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2.1);j.fase=9;
  j.projeteis=[new Projetil(100,220,490,0,20,'jogador')];j.atualizar(.1);
  assert.equal(j.projeteis[0].x,149);
  j.projeteis[0].x=901;j.atualizar(.1);assert.equal(j.projeteis.length,0);
});
test('chefes de setores com terreno mantêm distância do teto e do chão',()=>{
  const b=new InimigoEspecial(800,0,5);
  for(let i=0;i<100;i++){b.atualizar(.1,450);assert.ok(b.y>=120&&b.y+b.altura<=330);}
});

test('intro dura dois segundos sem inimigos nem disparos',()=>{
  const j=new Jogo();j.iniciar();const x=j.nave.x;
  j.atualizar(1,new Set(['ArrowRight','Space']));assert.equal(j.estado,'intro_fase');
  assert.equal(j.nave.x,x);assert.equal(j.projeteis.length,0);assert.equal(j.tempoFase,0);
  j.atualizar(1);assert.equal(j.estado,'jogando');
});
test('saída automática protege a nave e mantém a fase até sair da tela',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2);j.concluirFase();const x=j.nave.x;
  j.atualizar(.1,new Set(['ArrowLeft','Space']));assert.ok(j.nave.x>x);assert.equal(j.fase,1);
  assert.equal(j.projeteis.length,0);assert.equal(j.nave.vida,100);
  j.atualizar(4);assert.equal(j.fase,2);assert.equal(j.estado,'intro_fase');assert.equal(j.nave.x,80);
  assert.equal(j.pontos,500);
});
test('pausa preserva a introdução e a saída',()=>{
  const j=new Jogo();j.iniciar();j.alternarPausa();j.atualizar(5);assert.equal(j.tempoIntro,2);
  j.alternarPausa();assert.equal(j.estado,'intro_fase');j.atualizar(2);
  j.concluirFase();j.alternarPausa();const x=j.nave.x;j.atualizar(5);assert.equal(j.nave.x,x);
  j.alternarPausa();assert.equal(j.estado,'saida_fase');
});
test('rápida tem maior cadência e plasma é projétil próprio',()=>{
  const n=new Nave(0,0);n.atirar();const normal=n.recarga;
  new PowerUp(0,0,'rapida').aplicar(n);assert.equal(n.atirar().length,1);assert.ok(n.recarga<normal);
  new PowerUp(0,0,'plasma').aplicar(n);assert.ok(n.atirar()[0] instanceof Plasma);
  assert.equal(n.armaPrincipal,'plasma');assert.equal(n.tempoArma,12);
});
test('arma nova substitui anterior e cura não altera arma',()=>{
  const n=new Nave(0,0);new PowerUp(0,0,'laser').aplicar(n);
  new PowerUp(0,0,'cura').aplicar(n);assert.equal(n.armaPrincipal,'laser');
  new PowerUp(0,0,'triplo').aplicar(n);assert.equal(n.atirar().length,3);
  n.atualizar(12,new Set(),900,450);assert.equal(n.armaPrincipal,'normal');assert.equal(n.atirar().length,1);
});
test('tempo da arma não diminui durante transição de fase',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2);j.nave.equiparArma('laser');j.concluirFase();
  j.atualizar(4);j.atualizar(2);assert.equal(j.nave.tempoArma,12);
});

test('sprite da nave tem dimensões coerentes e não modifica a hitbox',()=>{
  const n=new Nave(50,100);
  assert.equal(SPRITE_NAVE.length,15);
  assert.ok(SPRITE_NAVE.every(l=>l.length===24));
  assert.equal(n.largura,48);assert.equal(n.altura,30);
  n.atualizar(.1,new Set(['ArrowUp']),900,450);
  assert.ok(n.inclinacao<0);assert.equal(n.y,74);
  n.atualizar(.1,new Set(['ArrowDown']),900,450);
  assert.ok(n.inclinacao>0);assert.equal(n.y,100);
});
test('sprite anima motor, cor do canhão e saída sem modificar estado',()=>{
  const n=new Nave(50,100);const rects=[];
  const ctx={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){rects.push({x,y,w,h,cor:this.fillStyle});}};
  n.desenhar(ctx,0);const chama=rects[0].w;rects.length=0;
  n.desenhar(ctx,.05);assert.ok(rects[0].w>chama);rects.length=0;
  n.equiparArma('laser');n.desenhar(ctx,0,true);
  assert.ok(rects[0].w>chama);assert.ok(rects.some(r=>r.x===42&&r.cor===ARMAS.laser.cor));
  assert.equal(n.x,50);assert.equal(n.y,100);assert.equal(n.vida,100);
});
test('sprite desenha faíscas somente com vida crítica',()=>{
  const n=new Nave(0,0);let cont=0;
  const ctx={save(){},restore(){},translate(){},fillRect(){cont++;}};
  n.desenhar(ctx,0);const normal=cont;cont=0;n.vida=20;n.desenhar(ctx,0);
  assert.equal(cont,normal+2);
});

test('piranha mantém tamanho, vida e padrão de ataque do primeiro chefe',()=>{
  const b=new InimigoEspecial(800,100,1);
  assert.equal(b.nome,'Piranha alienígena');assert.equal(b.largura,112);assert.equal(b.altura,86);
  assert.equal(b.vida,320);b.recarga=0;const [p]=b.atirar();
  assert.equal(p.dano,15);assert.equal(p.vy,0);assert.equal(b.recarga,1.6);
});
test('sprite da piranha tem quadros distintos e dimensões fixas',()=>{
  const a=quadroPiranha(0,.5,320,320),b=quadroPiranha(0,.1,320,320);
  assert.equal(a.length,ALTURA_PIRANHA);assert.ok(a.every(l=>l.length===LARGURA_PIRANHA));
  assert.ok(a.join('')!==b.join(''));
  assert.ok(a.join('')!==quadroPiranha(.15,.5,320,320).join(''));
  assert.ok(a.join('')!==quadroPiranha(0,.5,80,320).join(''));
});
test('sprite desenha somente dentro da área do chefe e reage a dano',()=>{
  const b=new InimigoEspecial(800,100,1),rects=[];
  const ctx={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){rects.push({x,y,w,h,cor:this.fillStyle});}};
  b.desenhar(ctx);assert.ok(rects.length>100);
  assert.ok(rects.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=112&&r.y+r.h<=86));
  assert.ok(rects.some(r=>r.cor==='#fff0ce'));
  rects.length=0;b.receberDano(20);b.desenhar(ctx);
  assert.equal(b.vida,300);assert.ok(rects.some(r=>r.cor==='#ffe2d9'));
  b.atualizar(.1,450);assert.equal(b.flashDano,0);
});

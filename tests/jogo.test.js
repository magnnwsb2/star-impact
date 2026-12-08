import { quadroArteChefe, desenharArteChefe } from '../js/ArteChefes.js?v=5.0.0';
import { quadroPiranhaDetalhado } from '../js/SpritePiranha.js?v=5.1.0';
import { DERROTAS, desenharDerrotaChefe } from '../js/DerrotasChefes.js?v=5.1.0&ui=6';
import { terreno } from '../js/Terreno.js?v=4.8.0';
import { DESIGN_CHEFES, quadroChefe } from '../js/SpritesChefes.js?v=5.0.0';
import { desenharDerrotaPiranha } from '../js/SpritePiranha.js?v=5.1.0';
import { gradeLaser, pontosFogos, FRASE_FOGOS, desenharFogos, desenharGradeLaser } from '../js/EfeitosFase.js?v=4.7.0';
import { MODELOS_INIMIGOS, SPRITES_INIMIGOS } from '../js/SpriteInimigos.js?v=4.4.0';
import { quadroPiranha, LARGURA_PIRANHA, ALTURA_PIRANHA } from '../js/SpritePiranha.js?v=5.1.0';
import { SPRITE_NAVE } from '../js/SpriteNave.js?v=4.6.0';
import { Laser, Missil, Plasma, ARMAS } from '../js/Armas.js?v=5.1.0';
import { Ranking } from '../js/Ranking.js?v=4.3.0';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Jogo, ONDAS, VIDAS_POR_FASE } from '../js/Jogo.js?v=5.1.0&ui=2';
import { Entidade, Colisor } from '../js/Entidade.js?v=4.3.0';
import { Nave } from '../js/Nave.js?v=5.1.0&ui=2';
import { Inimigo, InimigoEspecial } from '../js/Inimigo.js?v=5.1.0';
import { Projetil, ProjetilTeleguiado } from '../js/Projetil.js?v=5.1.0';
import { PowerUp } from '../js/PowerUp.js?v=5.1.0';
test('herança, super e atributos privados com getters e setters',()=>{
  const n=new Nave(0,0),e=new Inimigo(0,0),p=new Projetil(0,0,1,0,20,'jogador');
  for(const o of [n,e,p,new PowerUp(0,0,'cura')])assert.ok(o instanceof Entidade);
  n.vida=140;assert.equal(n.vida,100);e.vida=1;assert.equal(e.vida,1);p.dano=-1;assert.equal(p.dano,0);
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
  j.projeteis=[new Projetil(300,100,0,0,1,'jogador'),new Projetil(300,100,0,0,1,'jogador'),new Projetil(300,100,0,0,1,'jogador')];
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
    j.tempoFase=ONDAS[f-1].duracao;j.atualizar(.01);assert.ok(j.chefe instanceof InimigoEspecial);
    nomes.add(j.chefe.nome);j.chefe.receberDano(10000);j.chefe.atualizarEspecial(1.5);j.chefe.atualizarEspecial(.9);j.chefe.receberDano(10000);j.atualizar(.01);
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
  const a=new Inimigo(250,y,'verde'),b=new InimigoEspecial(400,y,1);
  j.inimigos=[a,b];new PowerUp(0,0,'laser').aplicar(j.nave);j.projeteis=j.nave.atirar(j.largura);
  assert.ok(j.projeteis[0] instanceof Laser);assert.equal(j.nave.atirar(j.largura).length,0);
  j.verificarColisoes();assert.equal(a.ativa,false);const vida=b.vida;
  assert.equal(vida,b.vidaMaxima-4.5);j.verificarColisoes();assert.equal(b.vida,vida);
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
  j.verificarTerreno();assert.equal(j.nave.vida,90);assert.ok(!terreno(2,0,j.largura,j.altura).some(b=>Colisor.verificar(j.nave,b)));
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
  const j=new Jogo(),e=new Inimigo(700,50,'vermelho',2);e.atualizar(.1,450,j.nave);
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
  j.atualizar(.1,new Set(['ArrowLeft','Space']));assert.equal(j.nave.x,x);j.atualizar(1.2);assert.ok(j.nave.x>x);assert.equal(j.fase,1);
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

test('piranha maior mantém padrão de ataque do primeiro chefe',()=>{
  const b=new InimigoEspecial(800,100,1);
  assert.equal(b.nome,'Piranha alienígena');assert.equal(b.largura,170);assert.equal(b.altura,130);
  assert.equal(b.vida,65);b.recarga=0;const [p]=b.atirar();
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
  assert.ok(rects.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=170&&r.y+r.h<=130));
  assert.ok(rects.some(r=>r.cor==='#fff0ce'));
  rects.length=0;b.receberDano(20);b.desenhar(ctx);
  assert.equal(b.vida,45);assert.ok(rects.some(r=>r.cor==='#ffe2d9'));
  b.atualizar(.1,450);assert.equal(b.flashDano,0);
});

test('cinco tipos resistem exatamente à quantidade de tiros normais solicitada',()=>{
  for(const [tipo,vida] of Object.entries({verde:2,azul:3,laranja:5,vermelho:7,dourado:10})){
    const j=new Jogo();j.iniciar();const e=new Inimigo(300,100,tipo);
    j.inimigos=[e];assert.equal(e.vida,vida);
    for(let i=0;i<vida;i++){
      j.nave.recarga=0;const [p]=j.nave.atirar();assert.equal(p.dano,1);
      p.x=e.x;p.y=e.y+5;j.projeteis=[p];j.verificarColisoes();
      assert.equal(e.ativa,i<vida-1||tipo==='vermelho');
      if(i===vida-1&&tipo==='vermelho')assert.equal(e.reviverEm,2);
    }
  }
});
test('cinco sprites diferentes e dimensões coerentes com a colisão',()=>{
  const formas=new Set();
  for(const tipo of Object.keys(MODELOS_INIMIGOS)){
    const e=new Inimigo(0,0,tipo),m=SPRITES_INIMIGOS[tipo];
    assert.equal(m.length*2,e.altura);assert.ok(m.every(l=>l.length*2===e.largura));
    formas.add(m.join(''));assert.ok(m.some(l=>l.includes('B')));
    e.desenhar({save(){},restore(){},translate(){},fillRect(){}});
  }
  assert.equal(formas.size,5);
});
test('mini boss aparece no meio da onda e não bloqueia ondas comuns',()=>{
  const j=new Jogo();j.iniciar();j.atualizar(2);j.nave.escudo=100;
  for(let i=0;i<299;i++)j.atualizar(.05);
  assert.equal(j.inimigos.filter(e=>e.miniBoss).length,0);
  j.atualizar(.1);assert.equal(j.inimigos.filter(e=>e.miniBoss).length,1);
  assert.ok(j.inimigos.some(e=>!e.miniBoss));const n=j.totalInimigos;
  for(let i=0;i<80;i++)j.atualizar(.05);
  assert.ok(j.totalInimigos>n);assert.equal(j.inimigos.filter(e=>e.miniBoss).length,1);
});
test('mini boss patrulha quatro direções e alterna armas',()=>{
 const n=new Nave(80,100),e=new Inimigo(740,160,'dourado',2);
 const dx=new Set(),dy=new Set();
 for(let i=0;i<300;i++){const x=e.x,y=e.y;e.atualizar(.05,450,n,900);dx.add(Math.sign(e.x-x));dy.add(Math.sign(e.y-y));}
 assert.ok(dx.has(-1)&&dx.has(1)&&dy.has(-1)&&dy.has(1));
 e.recarga=0;assert.equal(e.atirar(n).length,3);e.recarga=0;const [p]=e.atirar(n);assert.equal(p.dano,18);assert.ok(p.vy!==0);
});
test('chefes possuem 65 a 150 unidades e mini boss reinicia na fase seguinte',()=>{
 for(let i=1;i<=8;i++)assert.equal(new InimigoEspecial(800,100,i).vida,[65,75,85,95,105,115,130,150][i-1]);
 const j=new Jogo();j.iniciar();j.miniBossSpawnado=true;j.avancarFase();assert.equal(j.miniBossSpawnado,false);
});

test('vermelho revive uma vez com metade da vida e sem pontos prematuros',()=>{
 const j=new Jogo();j.iniciar();const e=new Inimigo(300,100,'vermelho');j.inimigos=[e];
 const tiro=()=>{j.projeteis=[new Projetil(e.x,e.y,0,0,10,'jogador')];j.verificarColisoes();};
 tiro();assert.equal(e.vida,0);assert.equal(e.reviverEm,2);assert.equal(j.pontos,0);assert.ok(!e.vulneravel);
 tiro();assert.equal(j.projeteis[0].ativa,true);assert.equal(e.atirar().length,0);
 e.atualizar(1,450,j.nave);assert.equal(e.vida,0);e.atualizar(1,450,j.nave);assert.equal(e.vida,3.5);
 tiro();assert.equal(e.ativa,false);assert.equal(j.pontos,e.pontos);tiro();assert.equal(j.pontos,e.pontos);
});
test('azul anuncia mutação, muda tamanho e preserva vida e centro',()=>{
 const e=new Inimigo(300,200,'azul');e.mutacaoEm=0;e.atualizarMutacao(.01);assert.equal(e.avisoMutacao,.6);
 const x=e.x+e.largura/2,y=e.y+e.altura/2;e.escalaAlvo=1.5;e.atualizarMutacao(.6);
 assert.equal(e.largura,66);assert.equal(e.altura,48);assert.equal(e.vida,3);assert.equal(e.x+e.largura/2,x);assert.equal(e.y+e.altura/2,y);
 const rects=[];e.desenhar({save(){},restore(){},translate(){},fillRect(x,y,w,h){rects.push({x,y,w,h});}});
 assert.ok(rects.some(r=>r.x>=44&&r.y>=0&&r.x+r.w<=66));
});
test('laranja fragmenta em duas verdes apenas uma vez, chefe não fragmenta',()=>{
 const j=new Jogo();j.iniciar();const e=new Inimigo(300,200,'laranja');j.inimigos=[e];
 j.projeteis=[new Projetil(e.x,e.y,0,0,20,'jogador')];j.verificarColisoes();
 assert.equal(j.inimigos.filter(x=>x.ativa&&x.tipo==='verde').length,2);
 assert.equal(j.pontos,e.pontos);assert.equal(e.fragmentar().length,0);
 const b=new InimigoEspecial(300,200,1);b.receberDano(100);assert.equal(b.fragmentar().length,0);
});
test('mini boss libera duas ondas limitadas e alterna três armas',()=>{
 const e=new Inimigo(700,200,'dourado');const n=new Nave(80,100);
 e.tempo=3.9;assert.equal(e.liberarReforcos().length,0);e.tempo=4;assert.equal(e.liberarReforcos().length,2);
 assert.equal(e.liberarReforcos().length,0);e.tempo=9;assert.equal(e.liberarReforcos().length,2);
 e.tempo=30;assert.equal(e.liberarReforcos().length,0);
 e.recarga=0;assert.equal(e.atirar(n).length,3);e.recarga=0;assert.equal(e.atirar(n)[0].dano,18);
 e.recarga=0;const [p]=e.atirar(n);assert.equal(p.largura,34);assert.equal(p.origem,'inimigo');
});
test('reforços respeitam limite e corredor de terreno',()=>{
 const j=new Jogo();j.iniciar();j.fase=2;const e=new Inimigo(700,120,'dourado',2);
 j.inimigos=Array.from({length:17},()=>new Inimigo(300,200));
 const novos=j.criarReforcos(e,['verde','azul']);assert.equal(novos.length,1);assert.ok(novos[0].y>=120&&novos[0].y+novos[0].altura<=330);
});
test('mini boss lança reforços no fluxo real da fase',()=>{
 const j=new Jogo();j.iniciar();j.atualizar(2);j.nave.escudo=100;
 const e=new Inimigo(700,200,'dourado');e.tempo=3.99;j.inimigos=[e];j.miniBossSpawnado=true;j.proximoInimigo=100;
 j.atualizar(.05);assert.equal(j.inimigos.length,3);assert.equal(e.reforcosEnviados,1);
});

test('todos os chefes trocam de arma a 75 e 50 por cento',()=>{
 for(let i=1;i<=8;i++){
  const b=new InimigoEspecial(800,100,i);b.recarga=0;const a=b.atirar();
  b.vida=b.vidaMaxima*.75;b.recarga=0;const c=b.atirar();
  b.vida=b.vidaMaxima*.5;b.recarga=0;const d=b.atirar();
  assert.equal(b.nivelAtaque,3);assert.ok(c.length>=a.length&&d.length>=c.length);
  assert.ok(c[0].dano>a[0].dano&&d[0].dano>c[0].dano);
 }
});
test('especial de 10 por cento obrigatório uma vez, inclusive com golpe fatal',()=>{
 const b=new InimigoEspecial(800,100,1);b.receberDano(999);
 assert.equal(b.vida,6.5);assert.equal(b.especial,'aviso');assert.ok(!b.vulneravel);
 b.receberDano(99);assert.equal(b.vida,6.5);assert.equal(b.atirar().length,0);
 b.atualizarEspecial(1.5);assert.equal(b.especial,'laser');
 b.atualizarEspecial(.9);assert.equal(b.especial,null);assert.ok(b.vulneravel);
 b.receberDano(99);assert.equal(b.ativa,false);
});
test('grade aleatória mantém espaços de pelo menos 1,5 nave',()=>{
 const n=new Nave(0,0);
 const a=gradeLaser(900,450,n,()=>.5);
 let i=0;const b=gradeLaser(900,450,n,()=>((i++*37)%97)/97);
 assert.ok(JSON.stringify(a)!==JSON.stringify(b));
 for(const grade of [a,b]){
   const vert=grade.filter(r=>r.largura===12),hor=grade.filter(r=>r.altura===12);
   for(const [lista,chave,total] of [[vert,'x',900],[hor,'y',450]]){let fim=0;for(const r of lista){assert.ok(r[chave]-fim>=72);fim=r[chave]+12;}assert.ok(total-fim>=72);}
   const seguro=new Nave(10,10);assert.ok(!grade.some(r=>Colisor.verificar(seguro,r)));
 }
});
test('aviso não causa dano, grade é estável e laser causa dano uma vez',()=>{
 const j=new Jogo();j.iniciar();j.atualizar(2);j.chefe=new InimigoEspecial(720,160,1);j.chefe.receberDano(1000);
 const grade=gradeLaser(900,450,j.nave,()=>.5);j.chefe.gradeEspecial=grade;
 j.nave.x=grade[0].x;j.nave.y=195;j.atualizar(.5);assert.equal(j.nave.vida,100);
 j.atualizar(1);assert.equal(j.chefe.especial,'laser');assert.equal(j.nave.vida,70);assert.ok(j.chefe.gradeEspecial===grade);
 j.atualizar(.5);assert.equal(j.nave.vida,70);j.atualizar(.4);assert.equal(j.chefe.especial,null);
 const k=new Jogo();k.iniciar();k.atualizar(2);k.chefe=new InimigoEspecial(720,160,1);k.chefe.receberDano(1000);
 k.nave.x=10;k.nave.y=10;k.atualizar(1.5);assert.equal(k.nave.vida,100);
});
test('celebração permanece tempo suficiente e forma frase com partículas',()=>{
 const j=new Jogo();j.iniciar();j.atualizar(2);j.nave.x=890;j.concluirFase();j.atualizar(1);assert.equal(j.estado,'saida_fase');
 assert.equal(FRASE_FOGOS,'FASE COMPLETADA!');assert.ok(pontosFogos(900,450).length>150);
 assert.ok(pontosFogos(900,450).every(p=>p.x>0&&p.x<900&&p.y>0&&p.y<450));
 let n=0;const ctx={save(){},restore(){},fillRect(){n++;}};
 desenharFogos(ctx,900,450,1.4);assert.ok(n>300);desenharGradeLaser(ctx,900,450,'laser');
 j.atualizar(3);assert.equal(j.estado,'intro_fase');assert.equal(j.fase,2);
});

test('ondas crescem de forma progressiva e respeitam a quota programada',()=>{
 for(let i=0;i<8;i++){
  const j=new Jogo();j.iniciar();j.atualizar(2);j.fase=i+1;const cfg=ONDAS[i];
  for(let k=0;k<Math.ceil(cfg.duracao/.05)+2;k++){j.nave.escudo=10000;j.atualizar(.05);}
  assert.equal(j.inimigosDaOnda,cfg.quantidade);assert.equal(j.totalInimigos,cfg.quantidade);
  if(!(j.chefe instanceof InimigoEspecial))throw Error('chefe fase '+(i+1)+' tempo '+j.tempoFase+' estado '+j.estado);
  assert.ok(j.miniBossSpawnado);assert.equal(cfg.quantidade,16+4*i);
 }
});
test('projéteis novos preservam dimensões e dano e usam cores distintas',()=>{
 const n=new Nave(100,100),rects=[];
 const ctx={fillStyle:'',save(){},restore(){},translate(){},fillRect(x,y,w,h){rects.push({x,y,w,h,cor:this.fillStyle});}};
 for(const arma of Object.keys(ARMAS)){
   n.equiparArma(arma);const [p]=n.atirar(900),w=p.largura,h=p.altura,d=p.dano;
   rects.length=0;p.desenhar(ctx);assert.ok(rects.length>=3);
   assert.ok(new Set(rects.map(r=>r.cor)).size>=2);
   assert.ok(rects.every(r=>r.w>=0&&r.h>=0));
   assert.equal(p.largura,w);assert.equal(p.altura,h);assert.equal(p.dano,d);
 }
 const p=new Projetil(100,100,-240,0,10,'inimigo');rects.length=0;p.desenhar(ctx);
 assert.ok(rects.some(r=>r.cor==='#ff6277'));assert.equal(p.dano,10);
});

test('sete desenhos aprovados têm matrizes únicas, animadas e paletas detalhadas',()=>{
 const formas=new Set();
 for(let fase=2;fase<=8;fase++){
  assert.ok(DESIGN_CHEFES[fase]);
  const a=quadroChefe(fase,0),b=quadroChefe(fase,.25);
  assert.equal(a.length,54);assert.ok(a.every(l=>l.length===72));
  assert.ok(new Set(a.flat()).size>=7);formas.add(JSON.stringify(a));
  const e=new InimigoEspecial(700,150,fase),rects=[];
  e.desenhar({save(){},restore(){},translate(){},strokeRect(){},fillRect(x,y,w,h){rects.push({x,y,w,h});}});
  assert.ok(rects.length>90);assert.ok(rects.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=e.largura&&r.y+r.h<=e.altura));
 }
 assert.equal(formas.size,7);
});
test('aviso animado não altera as coordenadas sorteadas',()=>{
 const grade=gradeLaser(900,450,undefined,()=>.5),antes=JSON.stringify(grade),a=[],b=[];
 const ctx=arr=>({save(){},restore(){},fillRect(...r){arr.push(r);}});
 desenharGradeLaser(ctx(a),900,450,'aviso',grade,1.4);desenharGradeLaser(ctx(b),900,450,'aviso',grade,.1);
 assert.ok(JSON.stringify(a)!==JSON.stringify(b));assert.equal(JSON.stringify(grade),antes);
});
test('piranha derrotada aparece no prato sem alterar o estado do chefe',()=>{
 const e=new InimigoEspecial(700,150,1),r=[];
 e.ativa=false;e.vida=0;const ctx={save(){},restore(){},translate(){},fillStyle:'',fillRect(x,y,w,h){r.push(this.fillStyle);}};
 desenharDerrotaPiranha(ctx,e,1.8,900,450);assert.ok(r.includes('#f1f7e8'));assert.ok(r.includes('#351a38'));assert.equal(e.x,700);assert.equal(e.vida,0);
});

test('corações seguem quantidade por fase sem alterar onda',()=>{
 for(let i=0;i<8;i++){const j=new Jogo();j.iniciar();j.atualizar(2);j.fase=i+1;
 for(let k=0;k<Math.ceil(ONDAS[i].duracao/.05)+2;k++){j.nave.escudo=10000;j.atualizar(.05);}
 assert.equal(j.vidasGeradas,VIDAS_POR_FASE[i]);assert.ok(j.chefe);
 j.avancarFase();if(i<7)assert.equal(j.vidasGeradas,0);}
});
test('coletáveis têm desenhos distintos sem letras e dentro da hitbox',()=>{
 const formas=new Set();for(const tipo of ['vida','cura','escudo','rapida','laser','missil','triplo','plasma']){
  const p=new PowerUp(0,0,tipo),r=[];p.desenhar({save(){},restore(){},translate(){},fillStyle:'',fillRect(x,y,w,h){r.push([x,y,w,h,this.fillStyle]);}});
  assert.ok(r.length>20);formas.add(JSON.stringify(r));assert.ok(r.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=26&&y+h<=26));
 }assert.equal(formas.size,8);
});
test('montanhas têm alturas variadas sem ultrapassar corredor seguro',()=>{
 for(const fase of [2,5,7,9]){const b=terreno(fase,0,900,450).filter(x=>!x.fogo);assert.ok(b.every(x=>x.largura===10&&x.altura<=120));assert.ok(new Set(b.map(x=>x.altura)).size>10);}
});
test('celebração dura no mínimo 3,8 segundos e nave sai depois',()=>{
 const j=new Jogo();j.iniciar();j.atualizar(2);j.concluirFase();const x=j.nave.x;
 j.atualizar(1);assert.equal(j.nave.x,x);j.atualizar(2.7);assert.equal(j.estado,'saida_fase');j.atualizar(.11);assert.equal(j.estado,'intro_fase');
});
test('eventos sonoros ligados a tiro, dano real e coleta',()=>{
 const j=new Jogo(),s=[];j.aoSom=x=>s.push(x);j.iniciar();j.atualizar(2);
 j.atualizar(.01,new Set(['Space']));assert.ok(s.includes('normal'));
 j.danoNave(10);j.danoNave(10);assert.equal(s.filter(x=>x==='dano').length,1);
 j.poderes=[new PowerUp(j.nave.x,j.nave.y,'vida')];j.verificarColisoes();assert.ok(s.includes('vida'));j.concluirFase();assert.ok(s.includes('fase'));
});

test('oito chefes possuem cenas de derrota próprias sem alterar seus estados',()=>{
 const formas=new Set();
 for(let i=1;i<=8;i++){
  const e=new InimigoEspecial(700,160,i);e.ativa=false;e.vida=0;
  const antes=JSON.stringify(e),r=[],labels=[];
  const ctx={save(){},restore(){},translate(){},strokeRect(){},fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite));assert.ok(w>=0&&h>=0);r.push([x,y,w,h,this.fillStyle]);},fillText(t){labels.push(t);}};
  for(const t of [0,.2,.5,1.2,1.8,3.7])desenharDerrotaChefe(ctx,e,t,900,450);
  assert.ok(r.length>100);assert.equal(JSON.stringify(e),antes);
  assert.ok(labels.includes(DERROTAS[i]));
  formas.add(JSON.stringify(r));
 }
 assert.equal(formas.size,8);
});
test('cenas não aparecem em chefes vivos nem na fase bônus',()=>{
 const ctx={save(){throw Error('renderização indevida');}};
 desenharDerrotaChefe(ctx,new InimigoEspecial(700,160,2),1,900,450);
 desenharDerrotaChefe(ctx,null,1,900,450);
});
test('todas as derrotas usam a mesma celebração e não alteram pontuação',()=>{
 for(let i=1;i<=8;i++){
  const j=new Jogo();j.iniciar();j.atualizar(2);j.fase=i;j.chefe=new InimigoEspecial(700,160,i);j.chefe.ativa=false;j.chefe.vida=0;
  j.concluirFase();j.atualizar(3.7);assert.equal(j.estado,'saida_fase');assert.equal(j.pontos,0);
  j.atualizar(.2);assert.equal(j.pontos,500);assert.equal(j.fasesSuperadas,1);
 }
});

test('arte premium decodifica os sete conceitos e preserva transparência e paleta',()=>{
 const formas=new Set();
 for(let i=2;i<=8;i++){
  const a=quadroArteChefe(i,0),b=quadroArteChefe(i,.125,3,true);
  assert.ok(a.w>=128&&a.h===112);assert.equal(a.pixels.length,a.w*a.h);
  assert.ok(a.pixels.includes(0));assert.ok(new Set(a.pixels).size>=30);
  assert.ok(a.pal.length>=64);assert.ok(a.pixels.every(v=>v<a.pal.length));
  assert.ok(a.pal.join('')!==b.pal.join(''));formas.add(a.pixels.join(','));
  assert.ok(quadroArteChefe(i,0)===a);
  const e=new InimigoEspecial(0,0,i),r=[];
  desenharArteChefe({save(){},restore(){},translate(){},strokeRect(){},fillRect(x,y,w,h){r.push([x,y,w,h]);}},e);
  assert.ok(r.length>100);assert.ok(r.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=e.largura&&y+h<=e.altura));
 }
 assert.equal(formas.size,7);
});
test('cauda, serpente e tentáculos continuam animados na arte premium',()=>{
 for(const i of [2,4,5,7,8]){
  const a=quadroArteChefe(i,0),b=quadroArteChefe(i,.125);
  assert.ok(a.pixels.some((v,j)=>v!==b.pixels[j]));
 }
});
test('piranha tem quatro vezes mais pixels e detalhes de cor',()=>{
 const a=quadroPiranhaDetalhado(0,.5,50,50),b=quadroPiranhaDetalhado(.15,.5,50,50);
 assert.equal(a.w,112);assert.equal(a.h,86);
 assert.ok(new Set(a.pixels.flat()).size>45);assert.ok(a.pixels.flat().includes(null));
 assert.ok(JSON.stringify(a.pixels)!==JSON.stringify(b.pixels));
});

test('chefes ampliados mantêm corredor seguro, entrada e hitbox de contato menor',()=>{
 const sizes=[[170,130],[180,145],[205,150],[185,150],[210,138],[220,155],[205,160],[225,170]];
 for(let i=1;i<=8;i++){const j=new Jogo(),b=new InimigoEspecial(899,0,i);
 assert.equal(b.largura,sizes[i-1][0]);assert.equal(b.altura,sizes[i-1][1]);
 for(let k=0;k<200;k++){b.atualizar(.05,450,j.nave);assert.ok(b.y>=0&&b.y+b.altura<=450);if([2,3,5,7,8].includes(i))assert.ok(b.y>=120-1e-8&&b.y+b.altura<=330+1e-8);}
 assert.ok(b.x+b.largura<=900);const hit=j.areaInimigo(b);assert.ok(hit.largura<b.largura&&hit.altura<b.altura);}
});
test('oito arsenais distintos e projéteis guiados entram na progressão',()=>{
 const assinaturas=new Set(),n=new Nave(80,220);
 for(let i=1;i<=8;i++){const b=new InimigoEspecial(700,150,i);b.recarga=0;const a=b.atirar(n);
 assinaturas.add(JSON.stringify(a.map(p=>[p.y,p.vy,p.largura,p.altura,p.onda||0])));
 b.vida=b.vidaMaxima*.5;b.rajada=2;b.recarga=0;assert.ok(b.atirar(n).some(p=>p instanceof ProjetilTeleguiado));}
 assert.equal(assinaturas.size,8);
});
test('projétil inimigo guiado curva rumo ao jogador e expira',()=>{
 const p=new ProjetilTeleguiado(600,100,16),n=new Nave(100,300);
 p.atualizar(.2,n);assert.ok(p.vy>0&&p.x<600);assert.equal(p.origem,'inimigo');
 const j=new Jogo();j.iniciar();j.atualizar(2);p.x=j.nave.x;p.y=j.nave.y;j.projeteis=[p];j.verificarColisoes();assert.equal(j.nave.vida,84);
 p.atualizar(5,n);assert.equal(p.ativa,false);
});
test('resistência dos inimigos comuns cresce por setor',()=>{
 for(const tipo of ['verde','azul','laranja','vermelho','dourado'])assert.equal(new Inimigo(0,0,tipo,8).vida,new Inimigo(0,0,tipo,1).vida+3);
});

test('mouse segue centro do cursor com velocidade máxima preservada e sem ultrapassar destino',()=>{
 const n=new Nave(100,100),t=new Set();t.alvoMouse={x:800,y:400};
 const x=n.x,y=n.y;n.atualizar(.05,t,900,450);assert.ok(Math.abs(Math.hypot(n.x-x,n.y-y)-13)<1e-7);
 t.alvoMouse={x:n.x+24+2,y:n.y+15+3};const ax=n.x+2,ay=n.y+3;n.atualizar(.05,t,900,450);assert.ok(Math.abs(n.x-ax)<1e-7&&Math.abs(n.y-ay)<1e-7);
 n.atualizar(.05,t,900,450);assert.ok(Math.abs(n.x-ax)<1e-7&&Math.abs(n.y-ay)<1e-7);
});
test('mouse respeita limites da tela e comando manual',()=>{
 const n=new Nave(100,100),t=new Set();t.alvoMouse={x:-100,y:900};
 for(let i=0;i<100;i++)n.atualizar(.05,t,900,450);assert.equal(n.x,0);assert.equal(n.y,420);
 t.add('ArrowRight');n.atualizar(.1,t,900,450);assert.equal(n.x,26);assert.equal(n.y,420);
});
test('disparo contínuo respeita recarga, pausas e introdução',()=>{
 const j=new Jogo();j.iniciar();const t=new Set(['Space']);j.atualizar(1,t);assert.equal(j.projeteis.length,0);j.atualizar(1,t);assert.equal(j.projeteis.length,0);
 j.atualizar(.01,t);assert.equal(j.projeteis.filter(p=>p.origem==='jogador').length,1);j.atualizar(.01,t);assert.equal(j.projeteis.filter(p=>p.origem==='jogador').length,1);
 j.alternarPausa();j.atualizar(1,t);assert.equal(j.projeteis.filter(p=>p.origem==='jogador').length,1);
});

test('primeiro chefe vira caldo de piranha com legenda e tigela',()=>{
 const e=new InimigoEspecial(700,160,1);e.vida=0;e.ativa=false;const labels=[],cores=[];
 const ctx={save(){},restore(){},fillRect(){cores.push(this.fillStyle);},fillText(t){labels.push(t);},translate(){}};
 desenharDerrotaChefe(ctx,e,2,900,450);assert.ok(labels.includes('CALDO DE PIRANHA'));assert.ok(cores.includes('#e2a044'));assert.equal(e.vida,0);
});

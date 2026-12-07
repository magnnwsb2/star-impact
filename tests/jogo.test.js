import test from 'node:test';
import assert from 'node:assert/strict';
import { Jogo } from '../js/Jogo.js';
import { Entidade, Colisor } from '../js/Entidade.js';
import { Nave } from '../js/Nave.js';
import { Inimigo, InimigoEspecial } from '../js/Inimigo.js';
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
  const j=new Jogo();j.iniciar();j.inimigos=[new Inimigo(j.nave.x,j.nave.y)];j.verificarColisoes();
  assert.equal(j.nave.vida,85);assert.equal(j.inimigos[0].ativa,false);
});
test('projétil inimigo reduz vida e é consumido',()=>{
  const j=new Jogo();j.iniciar();const p=new Projetil(j.nave.x,j.nave.y,-10,0,10,'inimigo');j.projeteis=[p];j.verificarColisoes();
  assert.equal(j.nave.vida,90);assert.equal(p.ativa,false);
});
test('cura, escudo e tiro triplo coletáveis',()=>{
  const j=new Jogo();j.iniciar();j.nave.vida=50;
  j.poderes=['cura','escudo','triplo'].map(t=>new PowerUp(j.nave.x,j.nave.y,t));j.verificarColisoes();
  assert.equal(j.nave.vida,75);assert.equal(j.nave.escudo,7);assert.equal(j.nave.tiroTriplo,10);
  assert.ok(j.poderes.every(p=>!p.ativa));assert.equal(j.nave.receberDano(20),false);assert.equal(j.nave.atirar().length,3);
});
test('projétil derrota inimigo e concede pontos uma única vez',()=>{
  const j=new Jogo();j.iniciar();const e=new Inimigo(300,100);j.inimigos=[e];
  j.projeteis=[new Projetil(300,100,0,0,20,'jogador'),new Projetil(300,100,0,0,20,'jogador')];
  j.verificarColisoes();assert.equal(e.ativa,false);assert.equal(j.pontos,100);
});
test('inimigos simultâneos e chefe resistente',()=>{
  const j=new Jogo();j.iniciar();
  for(let i=0;i<60;i++)j.atualizar(.05);
  assert.ok(j.inimigos.length>=2);
  const e=new Inimigo(0,0),b=new InimigoEspecial(800,100,1);
  assert.ok(b.vida>e.vida);b.recarga=0;assert.equal(b.atirar().length,3);
});
test('menu, pausa, game over e reinício',()=>{
  const j=new Jogo();assert.equal(j.estado,'menu');j.iniciar();j.alternarPausa();j.atualizar(1);assert.equal(j.tempo,0);
  j.alternarPausa();j.nave.vida=0;j.atualizar(.01);assert.equal(j.estado,'gameover');j.iniciar();assert.equal(j.nave.vida,100);
});
test('progressão e vitória após terceiro chefe',()=>{
  const j=new Jogo();j.iniciar();
  for(let f=1;f<=3;f++){
    j.tempoFase=16;j.atualizar(.01);assert.ok(j.chefe instanceof InimigoEspecial);
    j.chefe.receberDano(10000);j.atualizar(.01);
    assert.equal(j.estado,f===3?'vitoria':'jogando');
  }
});
test('movimentação limitada e disparo com recarga',()=>{
  const n=new Nave(0,0);n.atualizar(1,new Set(['ArrowLeft','ArrowUp']),900,450);assert.equal(n.x,0);assert.equal(n.y,0);
  assert.equal(n.atirar().length,1);assert.equal(n.atirar().length,0);
});

test('laser consome munição e atinge dois inimigos sem repetir dano',()=>{
  const j=new Jogo();j.iniciar();
  const y=j.nave.y+10;
  const a=new Inimigo(250,y,'tanque'),b=new InimigoEspecial(400,y,1);
  j.inimigos=[a,b];j.projeteis=j.nave.dispararEspecial(j.largura);
  assert.equal(j.nave.municaoEspecial,2);assert.equal(j.nave.dispararEspecial(j.largura).length,0);
  j.verificarColisoes();assert.equal(a.ativa,false);const vida=b.vida;
  assert.equal(vida,b.vidaMaxima-90);j.verificarColisoes();assert.equal(b.vida,vida);
  j.projeteis[0].atualizar(.3);assert.equal(j.projeteis[0].ativa,false);
});
test('míssil acompanha inimigo e munição é limitada',()=>{
  const j=new Jogo();j.iniciar();j.nave.selecionarArma('missil');
  const [m]=j.nave.dispararEspecial(j.largura),e=new Inimigo(400,50);
  const y=m.y;m.atualizar(.1,[e]);assert.ok(m.y<y);
  j.nave.municaoEspecial=0;j.nave.recargaEspecial=0;assert.equal(j.nave.dispararEspecial(j.largura).length,0);
  new PowerUp(0,0,'municao').aplicar(j.nave);assert.equal(j.nave.municaoEspecial,2);
  j.nave.municaoEspecial=5;new PowerUp(0,0,'municao').aplicar(j.nave);assert.equal(j.nave.municaoEspecial,6);
});
test('terreno causa dano e mantém a nave fora dos blocos',()=>{
  const j=new Jogo();j.iniciar();j.fase=2;j.nave.x=10;j.nave.y=430;
  j.verificarTerreno();assert.equal(j.nave.vida,90);assert.equal(j.nave.y,382);
  j.fase=1;j.nave.y=430;j.nave.invulneravel=0;j.verificarTerreno();assert.equal(j.nave.vida,90);
});

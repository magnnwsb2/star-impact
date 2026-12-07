import { Entidade, Colisor } from './Entidade.js';
import { Projetil } from './Projetil.js';
export class Inimigo extends Entidade {
  #vida;
  constructor(x, y, tipo = 'comum', fase = 1) {
    super(x, y, tipo === 'tanque' ? 54 : 40, tipo === 'tanque' ? 38 : 28);
    this.tipo=tipo;this.vidaMaxima=tipo==='tanque'?60:20;
    this.vida=this.vidaMaxima;
    this.velocidade=(tipo==='tanque'?64:tipo==='rapido'?150:105)+fase*12;
    this.dano=tipo==='tanque'?25:15;
    this.pontos=tipo==='tanque'?250:100;
    this.tempo=0;this.recarga=1.4+Math.random()*1.8;
    this.cor=tipo==='tanque'?'#d98cff':tipo==='rapido'?'#ffb357':'#f96b88';
  }
  get vida() { return this.#vida; }
  set vida(valor) { this.#vida=Math.max(0,Math.min(this.vidaMaxima,valor)); }
  receberDano(dano) { this.vida -= dano; if(this.vida===0)this.ativa=false; }
  atualizar(dt, altura) {
    this.tempo+=dt;this.recarga-=dt;
    this.x-=this.velocidade*dt;
    if(this.tipo==='rapido')this.y=Colisor.limitar(this.y+Math.sin(this.tempo*5)*65*dt,0,altura-this.altura);
  }
  atirar() {
    if(this.recarga>0)return [];
    this.recarga=2.3+Math.random()*1.5;
    return [new Projetil(this.x-12,this.y+this.altura/2,-240,0,10,'inimigo')];
  }
  desenhar(ctx) {
    ctx.save();ctx.translate(this.x,this.y);
    const w=this.largura,h=this.altura;
    ctx.fillStyle='#523252';ctx.fillRect(w*.18,0,w*.64,h);
    ctx.fillStyle=this.cor;ctx.fillRect(w*.1,h*.2,w*.8,h*.6);ctx.fillRect(0,h*.38,w,h*.24);
    ctx.fillStyle='#231c36';ctx.fillRect(w*.16,h*.4,w*.28,h*.2);
    ctx.fillStyle='#ffe0a8';ctx.fillRect(w*.2,h*.43,w*.13,h*.13);
    ctx.fillStyle='#c6d6ea';ctx.fillRect(w*.7,h*.28,w*.15,h*.44);
    if(this.vidaMaxima>20){ctx.fillStyle='#371c36';ctx.fillRect(0,-6,w,3);ctx.fillStyle='#ff8ac2';ctx.fillRect(0,-6,w*this.vida/this.vidaMaxima,3);}
    ctx.restore();
  }
}
export class InimigoEspecial extends Inimigo {
  constructor(x,y,fase) {
    super(x,y,'tanque',fase);
    this.largura=112;this.altura=86;
    this.vidaMaxima=240+fase*80;this.vida=this.vidaMaxima;
    this.dano=35;this.pontos=1000;this.cor='#b986ff';
    this.fase=fase;this.amplitude=120;
  }
  atualizar(dt, altura) {
    this.tempo+=dt;this.recarga-=dt;
    this.x=Math.max(altura*1.6,this.x-95*dt);
    this.y=(altura-this.altura)/2+Math.sin(this.tempo*1.4)*this.amplitude;
  }
  atirar() {
    if(this.recarga>0)return [];
    this.recarga=1.15;
    return [-90,0,90].map(vy=>new Projetil(this.x-12,this.y+this.altura/2,-260,vy,15,'inimigo'));
  }
  desenhar(ctx) {
    super.desenhar(ctx);
    ctx.fillStyle='#f9ceff';ctx.fillRect(this.x+15,this.y+12,22,8);ctx.fillRect(this.x+15,this.y+this.altura-20,22,8);
  }
}

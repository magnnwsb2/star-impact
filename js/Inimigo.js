import { Entidade, Colisor } from './Entidade.js';
import { Projetil } from './Projetil.js';
import { CHEFES } from './Fases.js?v=4.2.1';
import { desenharPiranha } from './SpritePiranha.js?v=4.2.1';
export class Inimigo extends Entidade {
  #vida;
  constructor(x, y, tipo = 'comum', fase = 1) {
    super(x, y, tipo === 'tanque' ? 54 : 40, tipo === 'tanque' ? 38 : 28);
    this.tipo=tipo;this.vidaMaxima=tipo==='tanque'?60:tipo==='polvo'?40:20;
    this.vida=this.vidaMaxima;
    this.velocidade=(tipo==='tanque'?64:tipo==='rapido'?150:105)+fase*12;
    this.dano=tipo==='tanque'?25:15;
    this.pontos=tipo==='tanque'?250:tipo==='polvo'?180:100;
    this.tempo=0;this.recarga=1.4+Math.random()*1.8;
    this.cor=tipo==='tanque'?'#d98cff':tipo==='rapido'?'#ffb357':tipo==='polvo'?'#c88dff':tipo==='inseto'?'#8ee586':tipo==='perseguidor'?'#6ad9fa':'#f96b88';
  }
  get vida() { return this.#vida; }
  set vida(valor) { this.#vida=Math.max(0,Math.min(this.vidaMaxima,valor)); }
  receberDano(dano) { this.vida -= dano; if(this.vida===0)this.ativa=false; }
  atualizar(dt, altura, nave) {
    this.tempo+=dt;this.recarga-=dt;
    this.x-=this.velocidade*dt;
    if(this.tipo==='perseguidor'&&nave)this.y=Colisor.limitar(this.y+Colisor.limitar(nave.y-this.y,-85,85)*dt,0,altura-this.altura);
    if(this.tipo==='rapido'||this.tipo==='inseto'||this.tipo==='polvo')this.y=Colisor.limitar(this.y+Math.sin(this.tempo*5)*65*dt,0,altura-this.altura);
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
    if(this.tipo==='inseto'||this.tipo==='polvo'){
      ctx.fillStyle=this.cor;
      for(let i=0;i<4;i++){const xx=w*.3+i*6;ctx.fillRect(xx,0,3,7);ctx.fillRect(xx,h-5,3,8);}
    }
    if(this.vidaMaxima>20){ctx.fillStyle='#371c36';ctx.fillRect(0,-6,w,3);ctx.fillStyle='#ff8ac2';ctx.fillRect(0,-6,w*this.vida/this.vidaMaxima,3);}
    ctx.restore();
  }
}
export class InimigoEspecial extends Inimigo {
  constructor(x,y,fase) {
    super(x,y,'tanque',fase);
    this.dados=CHEFES[fase-1];this.nome=this.dados.nome;
    this.largura=fase===8?140:fase===5?140:112;
    this.altura=fase===8?100:86;
    this.vidaMaxima=this.dados.vida;this.vida=this.vidaMaxima;
    this.dano=35;this.pontos=1000+fase*100;this.cor=this.dados.cor;
    this.fase=fase;this.amplitude=this.dados.amplitude;this.rajada=0;this.flashDano=0;
  }
  atualizar(dt, altura, nave, largura=900) {
    this.tempo+=dt;this.recarga-=dt;this.flashDano=Math.max(0,this.flashDano-dt);
    this.x=Math.max(largura-this.largura-65,this.x-95*dt);
    const amplitude=[2,3,5,7,8].includes(this.fase)?Math.min(this.amplitude,Math.max(0,(altura-this.altura)/2-120)):this.amplitude;
    this.y=(altura-this.altura)/2+Math.sin(this.tempo*this.dados.ritmo)*amplitude;
  }
  receberDano(dano){
    // A nave-mãe tem um escudo intermitente; o laser e o míssil o atravessam.
    if(this.fase===6&&Math.floor(this.tempo)%4<2&&dano<90)dano=Math.max(1,Math.ceil(dano/3));
    super.receberDano(dano);
    if(dano>0)this.flashDano=.09;
  }
  atirar(nave) {
    if(this.recarga>0)return [];
    this.recarga=this.dados.intervalo;this.rajada++;
    let tiros=this.dados.tiros;
    if(this.fase===7&&nave)tiros=tiros.map(v=>v+Colisor.limitar((nave.y-this.y)*.7,-100,100));
    if(this.fase===8&&this.vida<this.vidaMaxima/2)this.recarga*=.8;
    return tiros.map(vy=>new Projetil(this.x-12,this.y+this.altura/2,-240-this.fase*5,vy,15,'inimigo'));
  }
  desenhar(ctx) {
    if(this.dados.forma==='piranha'){desenharPiranha(ctx,this);return;}
    const w=this.largura,h=this.altura,forma=this.dados.forma;
    ctx.save();ctx.translate(this.x,this.y);
    const bloco=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b);};
    const brilho='#f9e4ff',sombra='#30243f',cor=this.cor;
    if(forma==='serpente'){
      for(let i=0;i<6;i++){const y=h/2-17+Math.sin(this.tempo*5+i*.9)*16;bloco(i*w/6,y,w/6+2,34,sombra);bloco(i*w/6+3,y+3,w/6-3,28,cor);bloco(i*w/6+5,y+6,6,6,brilho);}
    }else if(['polvo','hibrido','final'].includes(forma)){
      bloco(w*.24,5,w*.57,h*.55,sombra);bloco(w*.2,12,w*.64,h*.42,cor);
      for(let i=0;i<5;i++){const x=w*.25+i*w*.13,dy=8+Math.sin(this.tempo*6+i)*5;bloco(x,h*.5,w*.08,h*.25+dy,cor);bloco(x-6,h*.7+dy,w*.1,6,cor);}
      if(forma!=='polvo'){bloco(w*.3,5,w*.4,8,'#a7c0d3');bloco(w*.65,h*.25,w*.18,16,'#a7c0d3');}
    }else if(forma==='inseto'){
      bloco(w*.18,h*.25,w*.65,h*.5,cor);
      for(let i=0;i<4;i++){const x=w*.25+i*w*.15;bloco(x,4,8,h-8,cor);}
      bloco(0,h*.18,22,15,cor);bloco(0,h*.67,22,15,cor);bloco(w*.79,0,18,h*.3,cor);
    }else{
      bloco(w*.12,h*.2,w*.8,h*.6,sombra);bloco(w*.15,h*.25,w*.75,h*.5,cor);bloco(0,h*.4,w,h*.2,cor);
      if(forma!=='nave'){bloco(w*.18,4,w*.62,16,'#a7c0d3');bloco(w*.18,h-20,w*.62,16,'#a7c0d3');}
      if(forma==='mae'){bloco(w*.4,0,w*.5,h,cor);bloco(w*.48,8,w*.3,h-16,sombra);}
    }
    bloco(w*.12,h*.4,18,12,sombra);bloco(w*.12+3,h*.4+3,9,6,brilho);
    if(this.fase===6&&Math.floor(this.tempo)%4<2){ctx.strokeStyle='#8cf7ff';ctx.lineWidth=2;ctx.strokeRect(0,0,w,h);}
    ctx.restore();
  }
}

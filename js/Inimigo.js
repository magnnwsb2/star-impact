import { Entidade, Colisor } from './Entidade.js?v=4.3.0';
import { Projetil } from './Projetil.js?v=4.6.0';
import { CHEFES } from './Fases.js?v=4.3.0';
import { desenharPiranha } from './SpritePiranha.js?v=4.3.0';
import { MODELOS_INIMIGOS, desenharInimigoComum } from './SpriteInimigos.js?v=4.4.0';
export class Inimigo extends Entidade {
 #vida;
 constructor(x,y,tipo='verde',fase=1){
   const cfg=MODELOS_INIMIGOS[tipo]||MODELOS_INIMIGOS.verde;
   super(x,y,cfg.w*2,cfg.h*2);
   this.tipo=Object.hasOwn(MODELOS_INIMIGOS,tipo)?tipo:'verde';this.fase=fase;
   this.vidaMaxima=cfg.vida;this.vida=cfg.vida;this.velocidade=cfg.vel+fase*2;
   this.dano=cfg.dano;this.pontos=cfg.pontos;this.cor=cfg.cor;
   this.tempo=0;this.recarga=1.4+Math.random()*1.8;this.flashDano=0;
   this.miniBoss=this.tipo==='dourado';this.direcaoX=-1;this.direcaoY=1;this.rajada=0;
   this.chefeFinal=false;this.reviveu=false;this.reviverEm=0;this.baseW=this.largura;this.baseH=this.altura;
   this.mutacaoEm=3+Math.random()*1.5;this.avisoMutacao=0;this.escalaAlvo=1;
   this.reforcosEnviados=0;this.proximoReforco=4;
 }
 get vida(){return this.#vida;}
 set vida(valor){this.#vida=Math.max(0,Math.min(this.vidaMaxima,valor));}
 get vulneravel(){return this.ativa&&this.reviverEm<=0;}
 receberDano(dano){
   if(!this.vulneravel||dano<=0)return;
   this.vida-=dano;this.flashDano=.09;
   if(this.vida===0){
     if(this.tipo==='vermelho'&&!this.reviveu&&!this.chefeFinal){this.reviveu=true;this.reviverEm=2;this.flashDano=0;}
     else this.ativa=false;
   }
 }
 // Retorna apenas os reforços autorizados; Jogo limita o total de naves.
 liberarReforcos(){
   if(!this.miniBoss||!this.vulneravel||this.reforcosEnviados>=2||this.tempo<this.proximoReforco)return [];
   this.reforcosEnviados++;this.proximoReforco=this.tempo+5;
   return ['verde','azul'];
 }
 fragmentar(){
   if(this.chefeFinal||this.tipo!=='laranja'||this.ativa||this.fragmentou)return [];
   this.fragmentou=true;return ['verde','verde'];
 }
 atualizarMutacao(dt){
   if(this.tipo!=='azul')return;
   if(this.avisoMutacao>0){
     this.avisoMutacao=Math.max(0,this.avisoMutacao-dt);
     if(this.avisoMutacao===0){
       const cx=this.x+this.largura/2,cy=this.y+this.altura/2;
       this.largura=Math.round(this.baseW*this.escalaAlvo);this.altura=Math.round(this.baseH*this.escalaAlvo);
       this.x=cx-this.largura/2;this.y=cy-this.altura/2;
       this.mutacaoEm=3+Math.random()*2;
     }
   }else{
     this.mutacaoEm-=dt;
     if(this.mutacaoEm<=0){
       const opcoes=[.75,1,1.5].filter(v=>Math.round(this.baseW*v)!==this.largura);
       this.escalaAlvo=opcoes[Math.floor(Math.random()*opcoes.length)];this.avisoMutacao=.6;
     }
   }
 }
 atualizar(dt,altura,nave,largura=900){
   this.tempo+=dt;this.flashDano=Math.max(0,this.flashDano-dt);
   if(this.reviverEm>0){
     this.reviverEm=Math.max(0,this.reviverEm-dt);
     if(this.reviverEm===0){this.vida=this.vidaMaxima/2;this.recarga=.8;this.flashDano=.15;}
     return;
   }
   this.recarga-=dt;this.atualizarMutacao(dt);
   const margem=[2,3,5,7,8].includes(this.fase)?120:12;
   if(this.miniBoss){
     const minX=largura*.56,maxX=largura-this.largura-25;
     this.x+=this.direcaoX*this.velocidade*dt;
     if(this.x<=minX){this.x=minX;this.direcaoX=1;}
     else if(this.x>=maxX&&this.direcaoX>0){this.x=maxX;this.direcaoX=-1;}
     this.y+=this.direcaoY*this.velocidade*.85*dt;
     if(this.y<=margem){this.y=margem;this.direcaoY=1;}
     if(this.y+this.altura>=altura-margem){this.y=altura-margem-this.altura;this.direcaoY=-1;}
   }else{
     this.x-=this.velocidade*dt;
     if(this.tipo==='azul'){this.x-=(1-this.largura/this.baseW)*40*dt;this.y+=Math.sin(this.tempo*4)*45*dt;}
     if(this.tipo==='vermelho'&&nave)this.y+=Colisor.limitar(nave.y-this.y,-75,75)*dt;
     this.y=Colisor.limitar(this.y,margem,altura-margem-this.altura);
   }
 }
 atirar(nave){
   if(!this.vulneravel||this.recarga>0)return [];
   const x=this.x-12,y=this.y+this.altura/2;
   if(this.miniBoss){
     this.recarga=1.45;this.rajada++;
     if(this.rajada%3===0){
       const p=new Projetil(x-18,y-3,-340,0,16,'inimigo');p.cor='#d6a2ff';p.largura=34;p.altura=10;return [p];
     }
     if(this.rajada%3===2){
       const dy=nave?Colisor.limitar((nave.y+nave.altura/2-y)*.65,-155,155):0;
       const p=new Projetil(x,y,-300,dy,18,'inimigo');p.cor='#ffd36a';p.largura=18;p.altura=7;return [p];
     }
     return [-100,0,100].map(v=>new Projetil(x,y,-250,v,10,'inimigo'));
   }
   this.recarga=2.3+Math.random()*1.5;
   if(this.tipo==='vermelho')return [-55,55].map(v=>new Projetil(x,y,-250,v,10,'inimigo'));
   return [new Projetil(x,y,-240,0,10,'inimigo')];
 }
 desenhar(ctx){desenharInimigoComum(ctx,this);}
}
export class InimigoEspecial extends Inimigo {
  constructor(x,y,fase) {
    super(x,y,'laranja',fase);
    this.chefeFinal=true;this.dados=CHEFES[fase-1];this.nome=this.dados.nome;
    this.largura=fase===1?128:fase===8||fase===5?140:112;
    this.altura=fase===1?96:fase===8?100:86;
    this.vidaMaxima=this.dados.vida;this.vida=this.vidaMaxima;
    this.dano=35;this.pontos=1000+fase*100;this.cor=this.dados.cor;
    this.fase=fase;this.amplitude=this.dados.amplitude;this.rajada=0;this.flashDano=0;
    this.especial=null;this.especialUsado=false;this.tempoEspecial=0;this.especialAtingiu=false;
  }
  get nivelAtaque(){return this.vida<=this.vidaMaxima*.5?3:this.vida<=this.vidaMaxima*.75?2:1;}
  get vulneravel(){return super.vulneravel&&!this.especial;}
  atualizarEspecial(dt){
    if(!this.especial)return;
    this.tempoEspecial-=dt;
    if(this.tempoEspecial<=0&&this.especial==='aviso'){
      this.especial='laser';this.tempoEspecial=.9;
    }else if(this.tempoEspecial<=0){
      this.especial=null;this.tempoEspecial=0;this.recarga=.65;
    }
  }
  atualizar(dt, altura, nave, largura=900) {
    this.tempo+=dt;this.flashDano=Math.max(0,this.flashDano-dt);
    if(this.especial){this.atualizarEspecial(dt);return;}
    this.recarga-=dt;
    this.x=Math.max(largura-this.largura-65,this.x-95*dt);
    const amplitude=[2,3,5,7,8].includes(this.fase)?Math.min(this.amplitude,Math.max(0,(altura-this.altura)/2-120)):this.amplitude;
    this.y=(altura-this.altura)/2+Math.sin(this.tempo*this.dados.ritmo)*amplitude;
  }
  receberDano(dano){
    // A nave-mãe tem um escudo intermitente; o laser e o míssil o atravessam.
    if(this.fase===6&&Math.floor(this.tempo)%4<2&&dano<4.5)dano=Math.max(.25,dano/3);
    if(!this.vulneravel||dano<=0)return;
    // O especial acontece uma vez mesmo se um golpe ultrapassar 10%.
    if(!this.especialUsado&&this.vida-dano<=this.vidaMaxima*.1){
      this.vida=Math.max(this.vida-dano,this.vidaMaxima*.1);
      this.especialUsado=true;this.especial='aviso';this.tempoEspecial=1.5;this.especialAtingiu=false;
      this.flashDano=.09;return;
    }
    const nivel=this.nivelAtaque;
    super.receberDano(dano);
    if(this.nivelAtaque>nivel)this.recarga=Math.min(this.recarga,.4);
    if(dano>0)this.flashDano=.09;
  }
  atirar(nave) {
    if(!this.vulneravel||this.recarga>0)return [];
    const nivel=this.nivelAtaque;
    this.recarga=this.dados.intervalo*(nivel===1?1:nivel===2?.8:.65);this.rajada++;
    let tiros=this.dados.tiros;
    if(nivel>=2)tiros=[...new Set([...tiros,-100,0,100])].sort((a,b)=>a-b);
    if(nivel===3)tiros=[...new Set([...tiros,-160,-80,0,80,160])].sort((a,b)=>a-b);
    if(this.fase===7&&nave)tiros=tiros.map(v=>v+Colisor.limitar((nave.y-this.y)*.7,-100,100));
    return tiros.map(vy=>{
      const p=new Projetil(this.x-12,this.y+this.altura/2,-240-this.fase*5-(nivel-1)*30,vy,15+(nivel-1)*3,'inimigo');
      if(nivel>1){p.cor=nivel===2?'#ffb65e':'#ff72c6';p.largura=nivel===2?16:22;p.altura=nivel===2?6:8;}
      return p;
    });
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

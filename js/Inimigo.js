import { Entidade, Colisor } from './Entidade.js?v=4.3.0';
import { Projetil, ProjetilTeleguiado } from './Projetil.js?v=5.1.0';
import { CHEFES } from './Fases.js?v=5.1.0';
import { desenharChefe } from './SpritesChefes.js?v=5.0.0';
import { desenharPiranha } from './SpritePiranha.js?v=5.1.0';
import { MODELOS_INIMIGOS, desenharInimigoComum } from './SpriteInimigos.js?v=4.4.0';
export class Inimigo extends Entidade {
 #vida;
 constructor(x,y,tipo='verde',fase=1){
   const cfg=MODELOS_INIMIGOS[tipo]||MODELOS_INIMIGOS.verde;
   super(x,y,cfg.w*2,cfg.h*2);
   this.tipo=Object.hasOwn(MODELOS_INIMIGOS,tipo)?tipo:'verde';this.fase=fase;
   this.vidaMaxima=cfg.vida+Math.floor((fase-1)/2);this.vida=this.vidaMaxima;this.velocidade=cfg.vel+fase*2;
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
       const p=this.fase>=3?new ProjetilTeleguiado(x,y,18):new Projetil(x,y,-300,dy,18,'inimigo');p.cor='#ffd36a';p.largura=18;p.altura=7;return [p];
     }
     return [-100,0,100].map(v=>new Projetil(x,y,-250,v,10,'inimigo'));
   }
   this.recarga=2.3+Math.random()*1.5;
   if(this.tipo==='vermelho'){this.rajada++;if(this.fase>=3&&this.rajada%3===0)return [new ProjetilTeleguiado(x,y,12)];return [-55,55].map(v=>new Projetil(x,y,-250,v,10,'inimigo'));}
   return [new Projetil(x,y,-240,0,10,'inimigo')];
 }
 desenhar(ctx){desenharInimigoComum(ctx,this);}
}
export class InimigoEspecial extends Inimigo {
  constructor(x,y,fase) {
    super(x,y,'laranja',fase);
    this.chefeFinal=true;this.dados=CHEFES[fase-1];this.nome=this.dados.nome;
    this.largura=this.dados.largura;this.altura=this.dados.altura;
    this.vidaMaxima=this.dados.vida;this.vida=this.vidaMaxima;
    this.dano=35;this.pontos=1000+fase*100;this.cor=this.dados.cor;
    this.fase=fase;this.amplitude=this.dados.amplitude;this.rajada=0;this.flashDano=0;
    this.especial=null;this.especialUsado=false;this.tempoEspecial=0;this.especialAtingiu=false;this.gradeEspecial=null;
    this.hitboxMargemX=Math.round(this.largura*.07);this.hitboxMargemY=Math.round(this.altura*.07);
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
    this.x=Math.max(largura-this.largura-35,this.x-115*dt);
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
    const x=this.x-12,y=this.y+this.altura*.5;
    const velocidade=240+this.fase*5+(nivel-1)*22,dano=15+(nivel-1)*3;
    const tiro=(yy,vy,cor=this.cor,w=16,h=6,v=velocidade)=>{
      const p=new Projetil(x,yy,-v,vy,dano,'inimigo');p.cor=cor;p.largura=w;p.altura=h;return p;
    };
    // Cada chefe tem uma família distinta de armas, evoluindo com a vida.
    const mira=nave?Colisor.limitar((nave.y+nave.altura/2-y)*.65,-120,120):0;
    const cores=['','#ff9b9a','#ffac52','#a8eaff','#ce8aff','#8aff65','#e6a5ff','#fa82bb','#ff5b72'];
    const c=cores[this.fase];let tiros=[];
    if(this.fase===1){
      const ang=nivel===1?[0]:nivel===2?[-100,0,100]:[-160,-80,0,80,160];
      tiros=ang.map(v=>tiro(y,v,c,nivel===1?20:26,nivel===1?10:12));
    }else if(this.fase===2){
      for(const lado of [-1,1])for(let k=0;k<nivel;k++)tiros.push(tiro(y+lado*this.altura*.23,lado*(50+k*65),c,20,8));
    }else if(this.fase===3){
      for(const dy of [-.26,0,.26])for(let k=0;k<nivel;k++)tiros.push(tiro(y+dy*this.altura,(k-(nivel-1)/2)*70,c,26,8,velocidade-20));
    }else if(this.fase===4){
      const n=3+nivel*2;for(let k=0;k<n;k++)tiros.push(tiro(y,(k-(n-1)/2)*55,c,18,12));
      for(const p of tiros)p.onda=45;
    }else if(this.fase===5){
      const n=nivel*2;for(let k=0;k<n;k++)tiros.push(tiro(y+Math.sin(k+this.rajada)*this.altura*.25,(k-(n-1)/2)*55,c,24,8));
      for(const p of tiros)p.onda=65;
    }else if(this.fase===6){
      for(const dy of [-.28,0,.28])for(let k=0;k<nivel;k++)tiros.push(tiro(y+dy*this.altura,(k-(nivel-1)/2)*62,c,30,10));
    }else if(this.fase===7){
      for(let k=-nivel;k<=nivel;k++)tiros.push(tiro(y+k*8,mira+k*48,c,22,8));
    }else{
      const n=3+2*nivel;for(let k=0;k<n;k++)tiros.push(tiro(y+(k%2?14:-14),(k-(n-1)/2)*55+mira*.35,c,24,10));
    }
    // Mísseis identificáveis, com curva limitada e tempo de vida finito.
    if(nivel>=2&&this.rajada%3===0)tiros.push(new ProjetilTeleguiado(x,y+this.altura*.16,dano));
    if(nivel===3&&this.rajada%4===0)tiros.push(tiro(y,0,'#fff1ff',42,12,velocidade+25));
    return tiros;
  }
  desenhar(ctx) {
    if(this.dados.forma==='piranha'){desenharPiranha(ctx,this);return;}
    desenharChefe(ctx,this);
  }
}

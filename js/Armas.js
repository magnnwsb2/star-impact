import { Projetil } from './Projetil.js?v=4.6.0';
// O laser atravessa os inimigos, mas acerta cada um somente uma vez.
export class Laser extends Projetil {
  constructor(x,y,largura) {
    super(x,y-5,0,0,4.5,'jogador');
    this.largura=Math.max(1,largura-x);this.altura=10;
    this.duracao=0.24;this.atingidos=new Set();this.perfurante=true;
  }
  atualizar(dt) {this.duracao-=dt;if(this.duracao<=0)this.ativa=false;}
  desenhar(ctx) {
    ctx.save();const x=Math.round(this.x),y=Math.round(this.y),w=this.largura;
    ctx.fillStyle='#762665';ctx.fillRect(x,y,w,10);
    ctx.fillStyle='#f044e0';ctx.fillRect(x,y+2,w,6);
    ctx.fillStyle='#fff1ff';ctx.fillRect(x,y+4,w,2);
    for(let i=0;i<Math.min(w,900);i+=24){ctx.fillStyle='#ffc0fa';ctx.fillRect(x+i,y+2,Math.min(8,w-i),2);}
    ctx.restore();
  }
}
// O míssil corrige a trajetória em direção ao inimigo à frente.
export class Missil extends Projetil {
  constructor(x,y){
    super(x,y,330,0,5.5,'jogador');this.largura=22;this.altura=10;
  }
  atualizar(dt,inimigos=[]){
    let alvo=null,menor=Infinity;
    for(const e of inimigos){
      if(!e.ativa||e.x+e.largura<this.x)continue;
      const d=Math.hypot(e.x+e.largura/2-this.x,e.y+e.altura/2-this.y);
      if(d<menor){alvo=e;menor=d;}
    }
    if(alvo){
      const dy=alvo.y+alvo.altura/2-this.y-this.altura/2;
      this.vy=Math.max(-230,Math.min(230,dy*5));
    }else this.vy=0;
    super.atualizar(dt);
  }
  desenhar(ctx){
    ctx.save();ctx.translate(Math.round(this.x),Math.round(this.y));
    ctx.fillStyle='#a74b36';ctx.fillRect(-8,3,10,4);
    ctx.fillStyle='#ffce6d';ctx.fillRect(-5,4,6,2);
    ctx.fillStyle='#663b4c';ctx.fillRect(0,0,7,10);ctx.fillRect(7,1,11,8);
    ctx.fillStyle='#f9d65d';ctx.fillRect(4,2,14,6);
    ctx.fillStyle='#e75a42';ctx.fillRect(3,0,3,10);
    ctx.fillStyle='#fdf5df';ctx.fillRect(18,3,4,4);ctx.fillRect(8,3,9,2);
    ctx.restore();
  }
}

// Cada upgrade substitui a arma principal; os tiros comuns continuam ilimitados.
export const ARMAS={
  normal:{nome:'Normal',intervalo:.18,duracao:0,cor:'#73f4ff',simbolo:'N'},
  rapida:{nome:'Rápida',intervalo:.085,duracao:12,cor:'#7fffc1',simbolo:'R'},
  laser:{nome:'Laser',intervalo:.60,duracao:12,cor:'#ee81ff',simbolo:'L'},
  missil:{nome:'Míssil',intervalo:.75,duracao:12,cor:'#ffbb65',simbolo:'M'},
  triplo:{nome:'Tripla',intervalo:.24,duracao:12,cor:'#ffd56a',simbolo:'3'},
  plasma:{nome:'Plasma',intervalo:.34,duracao:12,cor:'#66baff',simbolo:'P'}
};
export class Plasma extends Projetil {
  constructor(x,y){
    super(x,y-7,380,0,2.25,'jogador');this.largura=20;this.altura=14;
  }
  desenhar(ctx){
    ctx.save();ctx.translate(Math.round(this.x),Math.round(this.y));
    ctx.fillStyle='#29469d';ctx.fillRect(0,5,20,4);ctx.fillRect(3,2,14,10);ctx.fillRect(6,0,8,14);
    ctx.fillStyle='#478dff';ctx.fillRect(3,4,14,6);ctx.fillRect(6,2,8,10);
    ctx.fillStyle='#72e8ff';ctx.fillRect(6,4,10,6);
    ctx.fillStyle='#f0ffff';ctx.fillRect(9,5,5,4);
    ctx.restore();
  }
}

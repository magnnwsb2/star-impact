import { Entidade } from './Entidade.js?v=4.3.0';
export class Projetil extends Entidade {
  #dano;
  constructor(x, y, vx, vy, dano, origem) {
    super(x, y, 12, 4);
    this.vx = vx; this.vy = vy;
    this.dano = dano; this.origem = origem;
  }
  get dano() { return this.#dano; }
  set dano(valor) { this.#dano = Math.max(0, valor); }
  atualizar(dt) { this.x += this.vx * dt; this.y += this.vy * dt; if(this.onda){this.tempoOnda=(this.tempoOnda||0)+dt;this.y+=Math.sin(this.tempoOnda*8)*this.onda*dt;} }
  desenhar(ctx) {

    const w=this.largura,h=this.altura,dir=this.vx<0?-1:1;
    const cor=this.cor||(this.origem==='jogador'?'#73f4ff':'#ff6277');
    ctx.save();ctx.translate(Math.round(this.x),Math.round(this.y));
    const pixel=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(dir===1?x:w-x-a,y,a,b);};
    if(w>=30){
      pixel(2,0,w-6,h,'#59356c');pixel(0,2,w-2,h-4,cor);
      pixel(4,Math.floor(h/2)-1,w-7,3,'#fff5ff');pixel(w-5,1,3,h-2,cor);
    }else if(h>=7){
      pixel(2,0,w-6,h,'#53304d');pixel(0,2,w-2,h-4,cor);
      pixel(4,1,w-8,h-2,cor);pixel(w-6,Math.floor(h/2)-1,4,3,'#fff3cf');
    }else{
      pixel(0,1,w-2,Math.max(1,h-2),cor);pixel(3,0,w-7,h,cor);
      pixel(w-7,1,5,Math.max(1,h-2),'#f6ffff');
    }
    ctx.restore();
  }
}

export class ProjetilTeleguiado extends Projetil {
  constructor(x,y,dano=16){
    super(x,y,-205,0,dano,'inimigo');
    this.largura=22;this.altura=9;this.cor='#ffca66';this.teleguiado=true;this.duracao=5;this.angulo=Math.PI;
  }
  atualizar(dt,nave){
    this.duracao-=dt;if(this.duracao<=0){this.ativa=false;return;}
    if(nave&&nave.vida>0){
      const desejado=Math.atan2(nave.y+nave.altura/2-this.y-this.altura/2,nave.x+nave.largura/2-this.x-this.largura/2);
      const delta=Math.atan2(Math.sin(desejado-this.angulo),Math.cos(desejado-this.angulo));
      this.angulo+=Math.max(-1.45*dt,Math.min(1.45*dt,delta));
      this.vx=Math.cos(this.angulo)*205;this.vy=Math.sin(this.angulo)*205;
    }
    super.atualizar(dt);
  }
  desenhar(ctx){
    super.desenhar(ctx);ctx.save();ctx.fillStyle='#f6a04a';
    const x=this.x+this.largura/2,y=this.y+this.altura/2;
    for(let i=1;i<=3;i++){ctx.globalAlpha=1-i*.22;ctx.fillRect(Math.round(x-Math.cos(this.angulo)*(12+i*5)),Math.round(y-Math.sin(this.angulo)*(12+i*5)),3,3);}
    ctx.restore();
  }
}

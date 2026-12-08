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
  atualizar(dt) { this.x += this.vx * dt; this.y += this.vy * dt; }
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

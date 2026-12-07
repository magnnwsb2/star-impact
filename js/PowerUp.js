import { Entidade } from './Entidade.js';
export class PowerUp extends Entidade {
  #duracao;
  constructor(x,y,tipo) {
    super(x,y,26,26);
    this.tipo=tipo;this.duracao=tipo==='escudo'?7:tipo==='triplo'?10:0;
  }
  get duracao(){return this.#duracao;}
  set duracao(valor){this.#duracao=Math.max(0,valor);}
  atualizar(dt){this.x-=85*dt;}
  aplicar(nave) {
    if(this.tipo==='cura')nave.vida+=25;
    if(this.tipo==='escudo')nave.escudo=this.duracao;
    if(this.tipo==='triplo')nave.tiroTriplo=this.duracao;
    if(this.tipo==='vida')nave.ganharVida();
    if(this.tipo==='municao')nave.municaoEspecial=Math.min(6,nave.municaoEspecial+2);
    this.ativa=false;
  }
  desenhar(ctx){
    const cores={cura:'#5ceaa2',escudo:'#65c2ff',triplo:'#ffd56a',municao:'#ee81ff',vida:'#ff748d'};
    ctx.save();ctx.fillStyle=cores[this.tipo];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;
    ctx.fillRect(this.x,this.y,26,26);ctx.shadowBlur=0;ctx.fillStyle='#102039';
    ctx.font='bold 18px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText({cura:'+',escudo:'S',triplo:'3',municao:'X',vida:'♥'}[this.tipo],this.x+13,this.y+13);ctx.restore();
  }
}

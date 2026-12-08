import { Entidade } from './Entidade.js?v=4.3.0';
import { ARMAS } from './Armas.js?v=4.3.0';
export class PowerUp extends Entidade {
  #duracao;
  constructor(x,y,tipo) {
    super(x,y,26,26);
    this.tipo=tipo;this.duracao=tipo==='escudo'?7:(ARMAS[tipo]?.duracao||0);
  }
  get duracao(){return this.#duracao;}
  set duracao(valor){this.#duracao=Math.max(0,valor);}
  atualizar(dt){this.x-=85*dt;}
  aplicar(nave) {
    if(!this.ativa)return;
    if(this.tipo==='cura')nave.vida+=25;
    if(this.tipo==='escudo')nave.escudo=this.duracao;
    if(this.tipo==='vida')nave.ganharVida();
    if(Object.hasOwn(ARMAS,this.tipo))nave.equiparArma(this.tipo);
    this.ativa=false;
  }
  desenhar(ctx){
    const item=ARMAS[this.tipo]||{cor: {cura:'#5ceaa2',escudo:'#65c2ff',vida:'#ff748d'}[this.tipo],simbolo:{cura:'+',escudo:'S',vida:'♥'}[this.tipo]};
    ctx.save();ctx.fillStyle=item.cor;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;
    ctx.fillRect(this.x,this.y,26,26);ctx.shadowBlur=0;ctx.fillStyle='#102039';
    ctx.font='bold 18px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(item.simbolo,this.x+13,this.y+13);ctx.restore();
  }
}

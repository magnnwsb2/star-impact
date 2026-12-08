import { Entidade } from './Entidade.js?v=4.3.0';
import { desenharItem } from './SpriteItens.js?v=4.8.0';
import { ARMAS } from './Armas.js?v=4.6.0';
export class PowerUp extends Entidade {
  #duracao;
  constructor(x,y,tipo) {
    super(x,y,26,26);
    this.tipo=tipo;this.tempo=0;this.duracao=tipo==='escudo'?7:(ARMAS[tipo]?.duracao||0);
  }
  get duracao(){return this.#duracao;}
  set duracao(valor){this.#duracao=Math.max(0,valor);}
  atualizar(dt){this.x-=85*dt;this.tempo+=dt;}
  aplicar(nave) {
    if(!this.ativa)return;
    if(this.tipo==='cura')nave.vida+=25;
    if(this.tipo==='escudo')nave.escudo=this.duracao;
    if(this.tipo==='vida')nave.ganharVida();
    if(Object.hasOwn(ARMAS,this.tipo))nave.equiparArma(this.tipo);
    this.ativa=false;
  }
  desenhar(ctx){desenharItem(ctx,this);}
}

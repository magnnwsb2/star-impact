import { Entidade, Colisor } from './Entidade.js';
import { Projetil } from './Projetil.js';
import { Laser, Missil, Plasma, ARMAS } from './Armas.js';
export class Nave extends Entidade {
  #vida = 100;
  constructor(x, y) {
    super(x, y, 48, 30);
    this.velocidade = 260;
    this.vidaMaxima=100;
    this.recarga = 0; this.invulneravel = 0;
    this.escudo = 0;
    this.armaPrincipal='normal';this.tempoArma=0;
  }
  get vida() { return this.#vida; }
  set vida(valor) { this.#vida = Colisor.limitar(valor, 0, this.vidaMaxima); }
  ganharVida(){
    this.vidaMaxima=Math.min(140,this.vidaMaxima+20);
    this.vida+=20;
  }
  receberDano(dano) {
    if (this.escudo > 0 || this.invulneravel > 0) return false;
    this.vida -= dano; this.invulneravel = 0.8;
    return true;
  }
  atualizar(dt, teclas, largura, altura) {
    let dx = Number(teclas.has('ArrowRight') || teclas.has('KeyD')) - Number(teclas.has('ArrowLeft') || teclas.has('KeyA'));
    let dy = Number(teclas.has('ArrowDown') || teclas.has('KeyS')) - Number(teclas.has('ArrowUp') || teclas.has('KeyW'));
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    this.x = Colisor.limitar(this.x + dx * this.velocidade * dt, 0, largura - this.largura);
    this.y = Colisor.limitar(this.y + dy * this.velocidade * dt, 0, altura - this.altura);
    for (const t of ['recarga','invulneravel','escudo','tempoArma']) this[t] = Math.max(0, this[t] - dt);
    if(this.tempoArma===0)this.armaPrincipal='normal';
  }
  equiparArma(tipo){
    if(!Object.hasOwn(ARMAS,tipo))return;
    this.armaPrincipal=tipo;this.tempoArma=ARMAS[tipo].duracao;this.recarga=0;
  }
  atirar(largura=900) {
    if(this.recarga>0)return [];
    const tipo=this.armaPrincipal;
    this.recarga=ARMAS[tipo].intervalo;
    const x=this.x+this.largura,y=this.y+this.altura/2;
    if(tipo==='laser')return [new Laser(x,y,largura)];
    if(tipo==='missil')return [new Missil(x,y-5)];
    if(tipo==='plasma')return [new Plasma(x,y)];
    const angulos=tipo==='triplo'?[-95,0,95]:[0];
    return angulos.map(vy=>{
      const p=new Projetil(x,y-2,tipo==='rapida'?590:490,vy,tipo==='rapida'?15:20,'jogador');
      if(tipo==='rapida')p.cor=ARMAS.rapida.cor;
      if(tipo==='triplo')p.cor=ARMAS.triplo.cor;
      return p;
    });
  }
  desenhar(ctx) {
    if (this.invulneravel > 0 && Math.floor(this.invulneravel * 16) % 2) return;
    ctx.save(); ctx.translate(this.x, this.y);
    if (this.escudo > 0) {
      ctx.strokeStyle='#65dfff'; ctx.lineWidth=2; ctx.beginPath();ctx.ellipse(24,15,34,25,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.fillStyle='#ffb85c'; ctx.fillRect(-12,11,15,8);
    ctx.fillStyle='#fff1b0'; ctx.fillRect(-7,13,10,4);
    ctx.fillStyle='#315b9b'; ctx.fillRect(8,1,20,28);
    ctx.fillStyle='#8cb6df'; ctx.fillRect(0,8,32,14);
    ctx.fillStyle='#e4f2ff'; ctx.fillRect(14,5,18,20);ctx.fillRect(32,10,13,10);ctx.fillRect(44,13,4,4);
    ctx.fillStyle='#29c9ff'; ctx.fillRect(24,10,10,7);ctx.fillRect(6,2,12,4);ctx.fillRect(6,24,12,4);
    ctx.restore();
  }
}

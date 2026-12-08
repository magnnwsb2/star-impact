import { Entidade, Colisor } from './Entidade.js?v=4.3.0';
import { Projetil } from './Projetil.js?v=5.1.0';
import { Laser, Missil, Plasma, ARMAS } from './Armas.js?v=5.1.0';
import { desenharSpriteNave } from './SpriteNave.js?v=4.6.0';
export class Nave extends Entidade {
  #vida = 100;
  constructor(x, y) {
    super(x, y, 48, 30);
    this.velocidade = 260;
    this.vidaMaxima=100;
    this.recarga = 0; this.invulneravel = 0;
    this.escudo = 0;
    this.armaPrincipal='normal';this.tempoArma=0;
    this.inclinacao=0;
  }
  get corCanhao(){return ARMAS[this.armaPrincipal].cor;}
  get intervaloDisparo(){return ARMAS[this.armaPrincipal].intervalo;}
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
    if(teclas.alvoMouse&&Number.isFinite(teclas.alvoMouse.x)&&Number.isFinite(teclas.alvoMouse.y)&&!dx&&!dy){
      const alvoX=Colisor.limitar(teclas.alvoMouse.x-this.largura/2,0,largura-this.largura);
      const alvoY=Colisor.limitar(teclas.alvoMouse.y-this.altura/2,0,altura-this.altura);
      const distX=alvoX-this.x,distY=alvoY-this.y,dist=Math.hypot(distX,distY);
      // Deslocamento limitado à mesma velocidade do teclado; sem saltos ou ultrapassar o cursor.
      const passo=this.velocidade*dt;
      if(dist>0&&passo>0){const divisor=Math.max(dist,passo);dx=distX/divisor;dy=distY/divisor;}
      this.inclinacao+=(dy*2-this.inclinacao)*Math.min(1,dt*12);
    }else{
      this.inclinacao+=(dy*2-this.inclinacao)*Math.min(1,dt*12);
      if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2;}
    }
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
      const p=new Projetil(x,y-2,tipo==='rapida'?590:490,vy,tipo==='rapida'?.75:1,'jogador');
      if(tipo==='rapida')p.cor=ARMAS.rapida.cor;
      if(tipo==='triplo')p.cor=ARMAS.triplo.cor;
      return p;
    });
  }
  desenhar(ctx,tempo=0,saindo=false) {
    if (this.invulneravel > 0 && Math.floor(this.invulneravel * 16) % 2) return;
    if (this.escudo > 0) {
      ctx.save();
      ctx.strokeStyle='#65dfff';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(this.x+24,this.y+15,34,25,0,0,Math.PI*2);ctx.stroke();
      ctx.restore();
    }
    desenharSpriteNave(ctx,this,tempo,saindo);
  }
}

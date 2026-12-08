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
    ctx.save(); ctx.fillStyle = this.cor || (this.origem === 'jogador' ? '#73f4ff' : '#ff6277');
    ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;
    super.desenhar(ctx);ctx.restore();
  }
}

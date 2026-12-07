// Classe base: toda entidade tem posição, tamanho e estado.
export class Entidade {
  constructor(x, y, largura, altura) {
    this.x = x; this.y = y;
    this.largura = largura; this.altura = altura;
    this.ativa = true;
  }
  atualizar(dt) {}
  desenhar(ctx) {
    ctx.fillRect(this.x, this.y, this.largura, this.altura);
  }
}
export class Colisor {
  static verificar(a, b) {
    return a.x < b.x + b.largura && a.x + a.largura > b.x &&
      a.y < b.y + b.altura && a.y + a.altura > b.y;
  }
  static limitar(valor, min, max) {
    return Math.max(min, Math.min(max, valor));
  }
  static foraDaTela(e, largura, altura) {
    return e.x + e.largura < 0 || e.x > largura ||
      e.y + e.altura < 0 || e.y > altura;
  }
}

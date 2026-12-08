// Sprite original de 24 x 15 pixels. Cada letra representa uma cor.
export const SPRITE_NAVE=[
  '........................',
  '..OOO...................',
  '..ODDOO.................',
  '..ODHHDOO...............',
  '.OODHHLDDOOO............',
  '.ODHHLLLDDDDOOOO........',
  '.ODDMMLLDBBBHLLLOOO.....',
  'ODDMHLLDBCCCCDLLLLLOOOOO',
  'ODDMHLLDBBBBDLLLLMMOOOO.',
  '.ODDMMLLDDDHMMMOOO......',
  '.ODHHLLLDDMMOOO.........',
  '.OODHHLDMOOO............',
  '..ODHHDOO...............',
  '..ODDOO.................',
  '..OOO...................'
];
const PALETA={
  O:'#23304c',D:'#49648a',H:'#8fb8dc',L:'#e9f5ff',
  M:'#607d9e',B:'#16466e',C:'#43dcff'
};

// Desenha pixels inteiros sem suavização. A inclinação é visual, não física.
export function desenharSpriteNave(ctx,nave,tempo=0,saindo=false){
  const x=Math.round(nave.x),y=Math.round(nave.y);
  const quadro=Math.floor(tempo*20)%3;
  const inclinacao=saindo?0:Math.round(nave.inclinacao);
  ctx.save();
  ctx.translate(x,y);
  // Propulsor de três quadros: chama maior na saída da fase.
  const chama=(saindo?16:8)+(quadro===0?2:quadro===1?6:0);
  ctx.fillStyle='#ad492e';ctx.fillRect(-chama,12,chama+2,8);
  ctx.fillStyle='#ff963e';ctx.fillRect(-chama+2,14,chama,4);
  ctx.fillStyle='#fff2ae';ctx.fillRect(-Math.max(2,chama-6),14,Math.max(2,chama-6),2);
  for(let linha=0;linha<SPRITE_NAVE.length;linha++){
    for(let coluna=0;coluna<24;coluna++){
      const cor=PALETA[SPRITE_NAVE[linha][coluna]];
      if(!cor)continue;
      const deslocamento=Math.round(inclinacao*(coluna-11.5)/12);
      const py=linha*2+deslocamento;
      ctx.fillStyle=cor;ctx.fillRect(coluna*2,py,2,2);
    }
  }
  // A ponta do canhão identifica a arma equipada por sua cor.
  ctx.fillStyle=nave.corCanhao;
  ctx.fillRect(42,14+inclinacao,6,2);
  if(nave.recarga>0&&nave.recarga>nave.intervaloDisparo-.045){
    ctx.fillStyle=nave.corCanhao;ctx.fillRect(48,12+inclinacao,4,6);
    ctx.fillStyle='#f9ffff';ctx.fillRect(48,14+inclinacao,6,2);
  }
  // Faíscas determinísticas quando o casco está crítico.
  if(nave.vida>0&&nave.vida<=nave.vidaMaxima*.25){
    const k=Math.floor(tempo*15)%4;
    ctx.fillStyle='#ffab59';ctx.fillRect(14-k*4,8-k*2,2,2);
    ctx.fillStyle='#fff2ad';ctx.fillRect(7-k*3,22+k*2,2,2);
  }
  ctx.restore();
}

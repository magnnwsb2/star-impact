// Cenários e partículas desenhados no Canvas, sem imagens externas.
const PALETAS=[
 ['#080e2a','#242b58','#52417e','#6f7eb7'],
 ['#1a0d27','#572039','#ae4b3c','#f08b53'],
 ['#071a26','#123b49','#235766','#53a29b']
];
export class Cenario {
  constructor(largura,altura){
    this.largura=largura;this.altura=altura;
    this.estrelas=Array.from({length:100},(_,i)=>({x:(i*137.71)%largura,y:(i*71.31)%altura,r:i%8===0?2:1,vel:i%3*20+12}));
  }
  desenhar(ctx,jogo){
    const w=this.largura,h=this.altura,t=jogo.tempo;
    const [a,b,c,d]=PALETAS[jogo.fase-1];
    const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(w*.78-t%120,h*.27,78,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=a;ctx.beginPath();ctx.arc(w*.78-t%120+35,h*.27-20,75,0,Math.PI*2);ctx.fill();
    for(const s of this.estrelas){ctx.fillStyle=s.r===2?'#d9e8ff':d;ctx.fillRect((s.x-t*s.vel%w+w)%w,s.y,s.r,s.r);}
    // Relevo distante e próximo, movendo-se em velocidades diferentes.
    for(let camada=0;camada<2;camada++){
      const passo=90, offset=t*(camada?52:24)%passo;
      ctx.beginPath();ctx.moveTo(0,h);
      for(let i=-1;i<=w/passo+2;i++){
        const x=i*passo-offset, n=i+Math.floor(t*(camada?52:24)/passo);
        const y=h-(camada?22:46)-Math.abs(Math.sin(n*1.67))*(camada?26:55);
        ctx.lineTo(x,y);ctx.lineTo(x+passo*.45,y+20);
      }
      ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=camada?a:c;ctx.globalAlpha=camada?.95:.45;ctx.fill();ctx.globalAlpha=1;
    }
    if(jogo.fase===3){
      ctx.fillStyle='#4b809344';for(let i=0;i<8;i++){const x=(i*150-t*35%150+w)%w;ctx.fillRect(x,0,30,40);ctx.fillRect(x+10,0,10,62);}
    }
  }
}

import { terreno } from './Terreno.js?v=4.8.0';
// Cenários em pixel art, desenhados sem imagens externas.
const CORES=[
 ['#080d29','#252554','#52417e','#6f7eb7'],
 ['#200e2c','#702c3d','#c35344','#ffad63'],
 ['#071a26','#174454','#25677b','#6ed9d0'],
 ['#171131','#583c80','#9b64b6','#f6bcf2'],
 ['#0d213b','#145467','#389dab','#a4f8eb'],
 ['#161a31','#384057','#7889a6','#f5c677'],
 ['#1a112d','#4c244e','#aa559c','#eaa6dc'],
 ['#220e24','#572343','#a24167','#ffa7ac'],
 ['#291928','#72444b','#b87852','#ffd587']
];
export class Cenario {
  constructor(largura,altura){
    this.largura=largura;this.altura=altura;
    this.estrelas=Array.from({length:100},(_,i)=>({x:(i*137.71)%largura,y:(i*71.31)%altura,r:i%8===0?2:1,vel:i%3*20+12}));
  }
  desenhar(ctx,jogo){
    const w=this.largura,h=this.altura,t=jogo.tempo, f=jogo.fase;
    const [a,b,c,d]=CORES[f-1];
    const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    for(const s of this.estrelas){ctx.fillStyle=s.r===2?'#d9e8ff':d;ctx.fillRect((s.x-t*s.vel%w+w)%w,s.y,s.r,s.r);}
    if(f===1)this.espaco(ctx,t,w,h);
    if(f===2)this.vulcao(ctx,t,w,h);
    if(f===3||f===6||f===8)this.fortaleza(ctx,t,w,h);
    if(f===4||f===5||f===7||f===9)this.relevo(ctx,t,w,h,f);
    for(const bloco of terreno(f,jogo.tempoFase,w,h))this.bloco(ctx,bloco,f);
  }
  espaco(ctx,t,w,h){
    const x=w*.76-((t*5)%100),y=h*.29;
    ctx.fillStyle='#6d579d';ctx.beginPath();ctx.arc(x,y,85,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(x,y,85,0,Math.PI*2);ctx.clip();
    for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#4a3f82':'#8a6bb0';ctx.fillRect(x-90,y-80+i*24,180,8);}
    ctx.restore();ctx.strokeStyle='#b08ed2';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,y,123,18,-.35,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<9;i++){
      const px=(i*173-t*29%(w+100)+w+100)%(w+100)-50,py=(i*89+40)%h,s=9+i%3*5;
      ctx.fillStyle='#494064';ctx.fillRect(px,py,s*2,s);ctx.fillRect(px+s*.3,py-s*.4,s*1.3,s*1.8);
      ctx.fillStyle='#75698c';ctx.fillRect(px+s*.3,py-s*.4,s,s*.4);ctx.fillStyle='#332d50';ctx.fillRect(px+s,py+s*.3,s*.6,s*.6);
    }
  }
  vulcao(ctx,t,w,h){
    ctx.fillStyle='#f7ae70';ctx.beginPath();ctx.arc(w*.78,h*.22,45,0,Math.PI*2);ctx.fill();
    for(let camada=0;camada<2;camada++){
      const passo=180,dist=t*(camada?29:13),offset=dist%passo,inicio=Math.floor(dist/passo);
      ctx.beginPath();ctx.moveTo(0,h);
      for(let i=-1;i<=Math.ceil(w/passo)+1;i++){
        const x=i*passo-offset,alto=95+Math.abs(Math.sin((i+inicio)*1.8))*105;
        ctx.lineTo(x,h-52);ctx.lineTo(x+60,h-alto);ctx.lineTo(x+85,h-alto);ctx.lineTo(x+130,h-65);
      }
      ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=camada?'#753249':'#4d263e';ctx.fill();
    }
    for(let i=0;i<20;i++){const x=(i*67-t*40%w+w)%w,y=h-55-((i*19+t*22)%115);ctx.fillStyle=i%2?'#f99d53':'#ffce81';ctx.fillRect(x,y,3,3);}
  }
  fortaleza(ctx,t,w,h){
    ctx.strokeStyle='#36748566';ctx.lineWidth=2;
    for(let i=0;i<6;i++){const y=48+i*70;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    for(let i=0;i<=Math.ceil(w/150)+1;i++){
      const x=i*150-t*24%150;
      ctx.fillStyle='#173744';ctx.fillRect(x,0,26,h);
      ctx.fillStyle='#28596a';ctx.fillRect(x+3,0,4,h);
      ctx.fillStyle='#102c3a';ctx.fillRect(x+40,100,82,h-200);
      ctx.strokeStyle='#377582';ctx.strokeRect(x+40,100,82,h-200);
      for(let j=0;j<5;j++){ctx.fillStyle=j%2?'#3cbdb599':'#326b7999';ctx.fillRect(x+55,130+j*38,50,3);}
    }
  }
  relevo(ctx,t,w,h,f){
    const c=CORES[f-1];
    for(let i=0;i<9;i++){
      const x=(i*145-t*22%(w+150)+w+150)%(w+150)-50;
      const a=50+(i%3)*28;
      ctx.fillStyle=c[2];ctx.globalAlpha=.38;
      ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x+20,h-a);ctx.lineTo(x+45,h-a-30);ctx.lineTo(x+85,h);ctx.fill();
      if(f===5||f===7){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+30,a);ctx.lineTo(x+70,0);ctx.fill();}
      if(f===4){ctx.beginPath();ctx.ellipse(x,100+(i*65)%250,54,20,.3,0,Math.PI*2);ctx.fill();}
      if(f===9){ctx.fillRect(x,h-a,22,a);ctx.fillRect(x-5,h-a,32,8);}
      ctx.globalAlpha=1;
    }
  }
  bloco(ctx,b,f){
    const {x,y,largura:w,altura:h,lado}=b;
    const cima=lado==='cima',borda=cima?y+h-5:y;
    if(b.fogo){ctx.fillStyle='#ff643b';ctx.fillRect(x,y,w,h);ctx.fillStyle='#ffe58a';ctx.fillRect(x+7,y,w-14,h);return;}
    if([2,5,7,9].includes(f)){
      const pal={2:['#302034','#542b39','#873c40','#d36c4c','#ffb65a'],5:['#102e43','#174d61','#286c80','#63b8c6','#a6fff0'],7:['#2b173a','#53274f','#853d79','#cf70a9','#ffc6e9'],9:['#382338','#653840','#a66049','#df945d','#ffdb8d']}[f];
      const id=b.id||0,topo=cima?y+h:y;
      ctx.fillStyle=pal[0];ctx.fillRect(x,y,w,h);
      for(let k=0;k<4;k++){
        const a=Math.floor(h*(k+1)/5),z=Math.floor(h*k/5);
        if(a>z){ctx.fillStyle=pal[4-k];ctx.fillRect(x,cima?topo-a:topo+z,w,a-z);}
      }
      if(h>15){ctx.fillStyle=pal[1];ctx.fillRect(x+2,cima?y+3:topo+Math.max(5,h*.3),2,Math.max(0,h*.35));}
      ctx.fillStyle=pal[4];ctx.fillRect(x,cima?topo-Math.min(2,h):topo,w,Math.min(2,h));
      if(id%4===0&&h>22){
        ctx.fillStyle=pal[0];ctx.fillRect(x+2,cima?topo-17:topo+11,3,6);
        ctx.fillStyle=pal[4];ctx.fillRect(x+5,cima?topo-11:topo+7,2,5);
      }
      if((f===2||f===9)&&h>=8){ctx.fillStyle='#ff9d42';ctx.fillRect(x,cima?y:y+h-4,w,4);if(id%3===0){ctx.fillStyle='#ffdd82';ctx.fillRect(x+2,cima?y+3:y+h-7,4,3);}}
      return;
    }
    ctx.fillStyle=f===2?'#382139':'#153747';ctx.fillRect(x,y,w,h);
    ctx.fillStyle=f===2?'#99413f':'#387384';ctx.fillRect(x,borda,w,5);
    if(f===2){
      ctx.fillStyle='#f77b46';ctx.fillRect(x,borda+(cima?-4:5),w,3);
      for(let i=0;i<4;i++){const px=x+i*25+7,py=cima?y+8:y+h-15;ctx.fillStyle='#633346';ctx.fillRect(px,py,12,6);}
      if(!cima){ctx.fillStyle='#ff9d42';ctx.fillRect(x,y+h-8,w,8);ctx.fillStyle='#ffe081';ctx.fillRect(x+10,y+h-6,30,2);}
    }else{
      ctx.fillStyle='#65e1cb';ctx.fillRect(x+4,borda,w-8,2);
      ctx.strokeStyle='#4c8a9666';ctx.strokeRect(x+7,y+8,w-14,h-16);
      ctx.fillStyle='#83cfd0';ctx.fillRect(x+15,y+h/2-2,16,4);ctx.fillStyle='#eeb95d';ctx.fillRect(x+w-20,y+h/2-2,6,4);
      for(let i=0;i<5;i++){ctx.fillStyle='#0c2434';ctx.fillRect(x+37+i*7,y+Math.max(7,h/2-7),4,12);ctx.fillStyle='#52b2b8';ctx.fillRect(x+37+i*7,y+Math.max(7,h/2-7),4,2);}
      for(const px of [x+9,x+w-12])for(const py of [y+10,y+h-13]){ctx.fillStyle='#9fc0c7';ctx.fillRect(px,py,3,3);}
    }
  }
}

// Pixel art original: 56 x 43 pixels, ampliada 2x no Canvas.
export const LARGURA_PIRANHA=56, ALTURA_PIRANHA=43;
const PALETA_PIRANHA={O:'#351a38',S:'#692a56',V:'#a93d67',R:'#de577f',H:'#ff9b9a',B:'#f8ca9e',T:'#fff0ce',D:'#55243d',E:'#ffe66d',P:'#241b32',G:'#fda7ae',C:'#ac678f'};
function criarQuadroPiranha(aberta,cauda,ferida){
  const m=Array.from({length:43},()=>Array(56).fill('.'));
  function pixel(x,y,c){if(x>=0&&x<56&&y>=0&&y<43)m[y][x]=c;}
  function caixa(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixel(i,j,c);}
  function poligono(p,c){
    for(let y=0;y<43;y++)for(let x=0;x<56;x++){
      let dentro=false;
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const [a,b]=p[i],[u,v]=p[j];
        if((b>y+.5)!==(v>y+.5)&&x+.5<(u-a)*(y+.5-b)/(v-b)+a)dentro=!dentro;
      }
      if(dentro)pixel(x,y,c);
    }
  }
  // Cauda e nadadeiras, com contorno e nervuras.
  poligono([[38,16],[46,15],[54,5+cauda],[56,8+cauda],[53,21],[56,33+cauda],[52,37+cauda],[45,28],[38,28]],'O');
  poligono([[42,17],[48,16],[54,9+cauda],[50,21],[54,33+cauda],[48,26],[42,25]],'V');
  poligono([[46,18],[53,11+cauda],[49,22],[53,31+cauda],[47,25]],'H');
  poligono([[15,12],[20,3],[25,6],[29,0],[33,6],[38,3],[42,14]],'O');
  poligono([[19,11],[21,6],[26,9],[29,3],[33,9],[38,6],[39,13]],'R');
  poligono([[24,12],[29,5],[31,12],[35,9],[37,13]],'H');
  poligono([[17,32],[24,41],[29,37],[33,43],[39,36],[43,30]],'O');
  poligono([[22,34],[24,38],[29,35],[33,40],[38,35],[40,32]],'V');
  // Corpo com borda escura, luz superior e ventre claro.
  poligono([[0,15],[6,10],[13,6],[25,6],[35,9],[43,14],[48,20],[46,28],[41,34],[31,38],[17,38],[8,35],[1,30],[1,25],[6,22],[0,20]],'O');
  poligono([[2,15],[7,12],[15,8],[25,8],[34,11],[42,15],[46,20],[44,28],[39,32],[30,36],[18,36],[9,33],[3,29],[3,26],[9,22],[2,19]],'V');
  poligono([[5,15],[14,9],[25,9],[33,12],[39,15],[37,23],[28,28],[16,27],[8,21]],'R');
  poligono([[8,14],[15,10],[24,10],[31,12],[28,14],[16,14],[10,17]],'H');
  poligono([[11,30],[18,29],[30,29],[40,26],[43,27],[38,32],[29,35],[18,35]],'B');
  poligono([[18,35],[29,35],[40,30],[44,27],[42,31],[35,35],[29,37],[18,36]],'S');
  for(let y=13;y<=28;y+=5)for(let x=29+(y%2)*2;x<=40;x+=5){
    caixa(x,y,2,1,'H');pixel(x+2,y+1,'C');caixa(x,y+2,2,1,'S');
  }
  poligono([[26,16],[29,18],[29,25],[26,28],[24,27],[27,24],[27,19]],'S');
  caixa(15,12,9,2,'O');caixa(13,14,13,8,'O');caixa(15,22,9,2,'O');
  caixa(15,14,9,8,'T');caixa(15,15,6,6,'E');caixa(15,16,4,4,'P');pixel(16,16,'T');
  caixa(20,15,3,1,'G');
  // Mandíbula abre antes do disparo e fecha depois.
  const fundo=aberta?29:25;
  poligono([[0,19],[7,19],[16,22],[18,25],[15,fundo+2],[6,fundo+3],[0,fundo]],'O');
  poligono([[0,21],[7,21],[15,23],[16,25],[13,fundo],[5,fundo+1],[0,fundo-1]],'D');
  for(let x=1;x<=10;x+=3){
    caixa(x,21+Math.floor(x/5),2,1,'T');pixel(x,22+Math.floor(x/5),'T');
    if(aberta)pixel(x,23+Math.floor(x/5),'B');
    caixa(x+1,fundo-1,2,1,'T');pixel(x+1,fundo-2,'B');
  }
  poligono([[0,fundo],[6,fundo+2],[13,fundo+1],[16,fundo],[17,fundo+2],[11,fundo+4],[4,fundo+4],[0,fundo+2]],'O');
  caixa(3,fundo+2,7,1,'R');
  poligono([[31,23],[40,25],[36,33],[31,31],[28,28]],'O');
  poligono([[31,25],[37,26],[35,31],[31,29]],'V');caixa(31,26,4,1,'H');
  if(ferida){
    for(let i=0;i<4;i++){pixel(31+i,10+i,'O');pixel(36+i,17+i,'B');}
    caixa(23,30,3,2,'S');pixel(24,29,'H');
  }
  return m.map(l=>l.join(''));
}
// Pré-calcula os 12 quadros para não rasterizar polígonos a cada atualização.
const QUADROS_PIRANHA=new Map();
for(const aberta of [false,true])for(const cauda of [-2,0,2])for(const ferida of [false,true]){
  QUADROS_PIRANHA.set([aberta,cauda,ferida].join(','),criarQuadroPiranha(aberta,cauda,ferida));
}
export function quadroPiranha(tempo,recarga,vida,vidaMaxima){
  const aberta=recarga<=.28||recarga>1.35;
  const cauda=[-2,0,2,0][Math.floor(tempo*7)%4];
  return QUADROS_PIRANHA.get([aberta,cauda,vida<=vidaMaxima*.35].join(','));
}
// Textura de 112 x 86: escamas, reflexos úmidos, nervuras, íris e dentes.
// A matriz original continua definindo a silhueta e todos os quadros de movimento.
const PIRANHA_DETALHES=new Map();
const rgbPeixe=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const hexPeixe=(c,k)=>'#'+rgbPeixe(c).map(v=>Math.round(Math.max(0,Math.min(255,v+k))).toString(16).padStart(2,'0')).join('');
export function quadroPiranhaDetalhado(tempo,recarga,vida,vidaMaxima){
 const original=quadroPiranha(tempo,recarga,vida,vidaMaxima);
 if(PIRANHA_DETALHES.has(original))return PIRANHA_DETALHES.get(original);
 const w=112,h=86,m=Array.from({length:h},()=>Array(w).fill(null));
 const base=(x,y)=>original[Math.floor(y/2)]?.[Math.floor(x/2)]||'.';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const c=base(x,y);if(c==='.')continue;let k=0,cor=PALETA_PIRANHA[c];
   if('VRHBCGS'.includes(c)){
     // Escamas em fileiras alternadas, com contorno fino e reflexo superior.
     const ex=(x+(Math.floor(y/5)%2)*3)%6,ey=y%5;
     if(x>42&&x<88&&y>20&&y<68){
       if((ey===4&&ex>0&&ex<5)||(ex===5&&ey===3))k=-19;
       else if(ey===0&&ex>0&&ex<4)k=20;
       else if(ey===1&&ex===1)k=10;
     }else if(y<24||x>87||y>69){
       // Raios finos de nadadeira e reflexos na superfície.
       const v=(x+Math.floor(y*.55))%7;k=v===0?-23:v===1?19:0;
     }else{
       k=Math.round(10*Math.sin(x*.13)-8*Math.cos(y*.15));
       if((x+y)%11===0)k+=8;
     }
     if(base(x,y-1)!==c&&base(x,y-1)!=='.')k+=9;
     if(base(x,y+1)!==c&&base(x,y+1)!=='.')k-=8;
   }
   if(c==='E'){const r=Math.hypot(x-35,y-34);k=r<5?22:r>8?-28:5; if((x+y)%4===0)k-=12;}
   if(c==='P'){k=x%3===0?4:0;}
   if(c==='T'||c==='B'){if(c==='T')k=x%3===0?0:y%2===0?4:-14;else k+=x%4===0?6:0;}
   if(c==='O'||c==='D'){k=(x%2===0&&y%2===0)?5:0;}
   m[y][x]=hexPeixe(cor,k);
 }
 // Reflexos pontuais no olho, sem alterar seu contorno.
 if(m[32]?.[32])m[32][32]='#fff9ea';if(m[33]?.[33])m[33][33]='#fff9ea';
 const a={w,h,pixels:m};PIRANHA_DETALHES.set(original,a);return a;
}
function telaPiranha(a,flash){
 const key=flash?'telaFlash':'tela';
 if(a[key])return a[key];
 try{
   const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(a.w,a.h):typeof document!=='undefined'?document.createElement('canvas'):null;
   if(!c)return null;c.width=a.w;c.height=a.h;
   const ctx=c.getContext('2d');if(!ctx||typeof ctx.createImageData!=='function')return null;
   const img=ctx.createImageData(a.w,a.h);
   for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){let cor=a.pixels[y][x];if(!cor)continue;
     if(flash&&cor!=='#351a38')cor='#ffe2d9';img.data.set([...rgbPeixe(cor),255],(y*a.w+x)*4);}
   ctx.putImageData(img,0,0);a[key]=c;return c;
 }catch{return null;}
}
export function desenharPiranha(ctx,chefe){
 const a=quadroPiranhaDetalhado(chefe.tempo,chefe.recarga,chefe.vida,chefe.vidaMaxima);
 ctx.save();ctx.translate(Math.round(chefe.x),Math.round(chefe.y));
 const c=typeof ctx.drawImage==='function'?telaPiranha(a,chefe.flashDano>0):null;
 if(c){ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,Math.round(chefe.largura),Math.round(chefe.altura));ctx.restore();return;}
 for(let y=0;y<a.h;y++){let x=0;while(x<a.w){const c=a.pixels[y][x];let fim=x+1;
   while(fim<a.w&&a.pixels[y][fim]===c)fim++;
   if(c){const x0=Math.round(x*chefe.largura/a.w),x1=Math.round(fim*chefe.largura/a.w),y0=Math.round(y*chefe.altura/a.h),y1=Math.round((y+1)*chefe.altura/a.h);
     if(x1>x0&&y1>y0){ctx.fillStyle=chefe.flashDano>0&&c!=='#351a38'?'#ffe2d9':c;ctx.fillRect(x0,y0,x1-x0,y1-y0);}}
   x=fim;
 }}
 ctx.restore();
}

 // Pequena cena de derrota: olhos em X, queda sobre prato e vapor.
export function desenharDerrotaPiranha(ctx,chefe,tempo,largura,altura){
 if(!chefe||chefe.ativa||tempo<0)return;
 const t=Math.max(0,Math.min(1,(tempo-.35)/.85)),s=1-(1-t)**3;
 const escala=1+(Math.min(.72,132/chefe.largura)-1)*s;const w=chefe.largura*escala,h=chefe.altura*escala;
 const x=chefe.x+(largura*.70-w/2-chefe.x)*s,y=chefe.y+(altura*.68-h/2-chefe.y)*s;
 ctx.save();
 if(tempo>=.35){
   const cx=largura*.70,cy=altura*.68+h*.35;
   const ovalPrato=(rx,ry,cor)=>{ctx.fillStyle=cor;for(let j=-ry;j<=ry;j+=2){const a=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));ctx.fillRect(Math.round(cx-a),Math.round(cy+j),2*a,2);}};
   ovalPrato(84,25,'#30465d');ovalPrato(80,22,'#b4d8e4');ovalPrato(69,16,'#f1f7e8');
   if(t>.9){ctx.fillStyle='#68bb69';ctx.fillRect(cx-65,cy-3,12,6);ctx.fillStyle='#ffdf71';ctx.fillRect(cx+50,cy-9,11,10);}
 }
 desenharPiranha(ctx,{...chefe,x,y,largura:w,altura:h,tempo:0,recarga:.5,vida:0,vidaMaxima:chefe.vidaMaxima,flashDano:0});
 // X sobre o olho original, com contorno branco.
 for(let i=0;i<7;i++){ctx.fillStyle='#fff0ce';ctx.fillRect(Math.round(x+(15+i)*w/56),Math.round(y+(14+i)*h/43),3,3);ctx.fillRect(Math.round(x+(21-i)*w/56),Math.round(y+(14+i)*h/43),3,3);ctx.fillStyle='#351a38';ctx.fillRect(Math.round(x+(15+i)*w/56)+1,Math.round(y+(14+i)*h/43)+1,2,2);ctx.fillRect(Math.round(x+(21-i)*w/56)+1,Math.round(y+(14+i)*h/43)+1,2,2);}
 if(t>.95){for(let j=0;j<3;j++){ctx.fillStyle='rgba(225,241,255,.65)';for(let i=0;i<8;i++){const k=(tempo*18+i*2)%24;ctx.fillRect(Math.round(x+w*.35+j*15+Math.sin(k*.25)*3),Math.round(y-3-k),2,2);}}}
 ctx.restore();
}

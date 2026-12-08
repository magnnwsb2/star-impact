import { quadroArteChefe } from './ArteChefes.js?v=5.0.0';
import { quadroChefe, PALETAS_CHEFES, desenharChefe } from './SpritesChefes.js?v=5.0.0';
import { desenharDerrotaPiranha } from './SpritePiranha.js?v=5.1.0';
// Somente apresentação: nenhuma colisão ou estado de combate é alterado.
export const DERROTAS={
 1:'CALDO DE PIRANHA',
 2:'LAGOSTA ESPACIAL',
 3:'SUCATA DE LUXO',
 4:'SUSHI ASTRAL',
 5:'SERPENTE EM PEÇAS',
 6:'FIM DA FROTA',
 7:'ESPETINHOS DE KRAKEN',
 8:'COROA DESTRONADA'
};
const clamp=(v)=>Math.max(0,Math.min(1,v));
function rect(ctx,x,y,w,h,c){if(w<=0||h<=0)return;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function oval(ctx,x,y,rx,ry,c){
 for(let j=-ry;j<=ry;j+=2){const a=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));rect(ctx,x-a,y+j,2*a,2,c);}
}
function prato(ctx,x,y,rx=86,ry=23){
 oval(ctx,x,y+4,rx,ry,'#24364e');oval(ctx,x,y,rx,ry,'#a8d2e0');oval(ctx,x,y-1,rx-6,ry-4,'#edf7ed');oval(ctx,x,y,rx-15,ry-8,'#d3e2d6');
}
function vapor(ctx,x,y,t){
 for(let k=0;k<3;k++)for(let i=0;i<9;i++){
  const a=(t*19+i*2.5+k*4)%25;rect(ctx,x+(k-1)*22+Math.sin(a*.3+k)*5,y-a,2,2,'rgba(229,248,255,.65)');
 }
}
function tempero(ctx,x,y){
 rect(ctx,x-70,y-5,15,6,'#368959');rect(ctx,x-66,y-8,9,4,'#75d779');
 oval(ctx,x+61,y-5,9,7,'#dfac3e');oval(ctx,x+61,y-5,7,5,'#fff2a5');rect(ctx,x+61,y-9,1,8,'#e1b84f');
}
function faiscas(ctx,x,y,t,cor='#ffc46a',n=20){
 for(let i=0;i<n;i++){const a=i*2.39996,idade=(t+i*.037)%1.15,r=idade*(38+i%4*24);
 ctx.globalAlpha=Math.max(0,1-idade/1.15);rect(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r+idade*idade*21,3,3,i%3===0?'#fff6d7':cor);}
 ctx.globalAlpha=1;
}
function olhoX(ctx,x,y){
 for(let i=0;i<7;i++){rect(ctx,x+i*2,y+i*2,3,3,'#fff6d9');rect(ctx,x+12-i*2,y+i*2,3,3,'#fff6d9');}
 for(let i=0;i<7;i++){rect(ctx,x+i*2+1,y+i*2+1,2,2,'#38243b');rect(ctx,x+13-i*2,y+i*2+1,2,2,'#38243b');}
}
function lagosta(ctx,x,y,t){
 // Carapaça segmentada, pinças e cauda em pixel art.
 for(const s of [-1,1]){
  const cy=y+s*16;
  rect(ctx,x-40,cy-3,28,7,'#873b35');rect(ctx,x-37,cy-5,17,5,'#e96b3a');
  oval(ctx,x-52,cy,16,10,'#6e3339');oval(ctx,x-52,cy-1,13,8,'#e65a35');
  rect(ctx,x-64,cy-2,11,3,'#edf7ed');rect(ctx,x-58,cy-7,9,3,'#ffad65');
  for(let i=0;i<3;i++){rect(ctx,x-13+i*13,cy-2,8,4,'#a03b34');rect(ctx,x-9+i*13,cy+s*2,4,8,'#eb7541');}
 }
 oval(ctx,x-10,y,24,17,'#6e3339');oval(ctx,x-10,y-1,21,14,'#eb6539');oval(ctx,x-13,y-5,15,6,'#ffad65');
 for(let i=0;i<5;i++){const a=x+12+i*9,r=13-i;oval(ctx,a,y,r+3,r,'#763337');oval(ctx,a+1,y-1,r,r-2,'#d85331');rect(ctx,a-3,y-r+3,5,2,'#ffb36a');}
 for(const s of [-1,1]){oval(ctx,x+59,y+s*7,11,7,'#9a3835');oval(ctx,x+60,y+s*7,8,5,'#ea7547');}
 olhoX(ctx,x-29,y-8);
}
function sushi(ctx,x,y,t){
 // Rolinhos de arroz com recheio lilás, alga e tentáculos murchos.
 for(let i=0;i<3;i++){
  const cx=x-42+i*42,cy=y+(i%2)*7;
  rect(ctx,cx-16,cy-13,32,24,'#203849');oval(ctx,cx,cy-12,17,9,'#203849');oval(ctx,cx,cy-13,14,7,'#f6eee1');
  oval(ctx,cx,cy-13,7,4,'#a960c7');rect(ctx,cx-3,cy-15,6,2,'#f49bc9');
  for(let j=0;j<4;j++)rect(ctx,cx-12+j*7,cy-5+(j%2)*4,2,3,'#43675f');
 }
 for(let i=0;i<4;i++){const a=x-23+i*12;rect(ctx,a,y+15,10,4,'#a75fc7');rect(ctx,a+7,y+18,6,3,'#d2a3ea');}
 rect(ctx,x-72,y-27,114,3,'#d5ac73');rect(ctx,x-68,y-33,114,3,'#eed2a1');
}
function espetos(ctx,x,y,t){
 for(let i=0;i<3;i++){
  const yy=y-14+i*15;
  rect(ctx,x-62,yy,124,3,'#b37d55');rect(ctx,x-58,yy,115,1,'#f1cb8b');
  for(let j=0;j<5;j++){const xx=x-43+j*19;oval(ctx,xx,yy,9,7,j%2?'#52607b':'#873453');oval(ctx,xx,yy-1,7,5,j%2?'#9caec2':'#e271a2');rect(ctx,xx-3,yy-4,6,2,j%2?'#e3f0e8':'#ffb2c4');rect(ctx,xx+1,yy+2,4,2,'#643447');}
 }
}
function pedacos(ctx,e,x,y,t){
 const arte=quadroArteChefe(e.fase,0,1,true),p=clamp((t-.24)/1.25);
 // Fragmentos reais do sprite: cada bloco se separa e cai em direção à pilha.
 const col=6,lin=3,w=e.largura*.88,h=e.altura*.88;
 for(let gy=0;gy<lin;gy++)for(let gx=0;gx<col;gx++){
  const id=gy*col+gx,des=(id*37%91)-45,altura=(id*19%36)-18;
  const sx=e.x+(x-w/2-e.x)*p+(gx-2.5)*w/col+ w/2;
  const sy=e.y+(y-h/2-e.y)*p+(gy-1)*h/lin+h/2;
  const ox=sx+des*p,oy=sy+altura*p+Math.sin(Math.PI*p)*(id%2? -22:14);
  const escala=1-.25*p;
  const u0=Math.floor(gx*arte.w/col),u1=Math.floor((gx+1)*arte.w/col),v0=Math.floor(gy*arte.h/lin),v1=Math.floor((gy+1)*arte.h/lin);
  for(let v=v0;v<v1;v+=2)for(let u=u0;u<u1;u+=2){
   const c=arte.pixels[v*arte.w+u];if(!c)continue;
   const a=(u-u0)*w/arte.w*escala,b=(v-v0)*h/arte.h*escala;
   rect(ctx,ox+a,oy+b,Math.max(1,w/arte.w*2*escala),Math.max(1,h/arte.h*2*escala),arte.pal[c]);
  }
 }
}
function sucata(ctx,x,y,t,fase){
 const pal=PALETAS_CHEFES[fase];
 oval(ctx,x,y+29,96,9,'#202c41');
 for(let i=0;i<8;i++){
  const xx=x-73+i*19,yy=y+12+(i*13%17);
  rect(ctx,xx,yy,16,10,pal[0]);rect(ctx,xx+2,yy+1,12,6,pal[2]);rect(ctx,xx+3,yy+1,8,2,pal[4]);
  if(i%2===0)rect(ctx,xx+5,yy-5,3,6,pal[5]);
 }
 if(fase===3){rect(ctx,x-69,y-5,48,11,pal[1]);rect(ctx,x-66,y-4,40,3,pal[4]);rect(ctx,x-20,y+3,4,8,'#ff9e6d');}
 if(fase===5){for(let i=0;i<6;i++){const xx=x-56+i*20;oval(ctx,xx,y+11+(i%2)*9,10,9,pal[0]);oval(ctx,xx,y+10+(i%2)*9,7,6,pal[3]);oval(ctx,xx,y+10+(i%2)*9,3,3,pal[1]);}}
 if(fase===6){for(let i=0;i<3;i++){const xx=x-30+i*24;rect(ctx,xx,y-12,19,25,pal[1]);rect(ctx,xx+3,y-9,13,4,pal[5]);rect(ctx,xx+6,y+4,6,4,'#e548ff');} }
 if(fase===8){
  for(let i=0;i<3;i++){const xx=x-23+i*18;rect(ctx,xx,y-25+(i%2)*6,8,19,'#efba4e');rect(ctx,xx+2,y-27+(i%2)*6,4,4,'#fff1ae');}
  rect(ctx,x-29,y-7,50,6,'#efba4e');oval(ctx,x+40,y+5,14,12,'#4a2c47');oval(ctx,x+40,y+5,10,8,'#8b364b');rect(ctx,x+38,y-4,3,18,'#24182d');
 }
 faiscas(ctx,x,y+5,t,pal[5],12);
}
// O primeiro chefe termina em uma tigela de caldo, com vapor e temperos.
function caldoPiranha(ctx,x,y,t){
 oval(ctx,x,y+38,76,10,'#202c41');
 for(let j=0;j<42;j+=2){
  const rx=Math.round(69*Math.sqrt(Math.max(0,1-(j/44)**2)));
  rect(ctx,x-rx,y+j,2*rx,2,j<8?'#46798c':j<27?'#346478':'#244757');
  rect(ctx,x-rx+7,y+j,6,2,'#6ba7b7');
 }
 oval(ctx,x,y,73,24,'#244757');
 oval(ctx,x,y-2,71,22,'#c6e4de');
 oval(ctx,x,y-2,64,17,'#a65b30');
 oval(ctx,x,y-3,59,14,'#e2a044');
 for(let i=0;i<10;i++){
  const xx=x-44+(i*23%88),yy=y-11+(i*7%20);
  rect(ctx,xx,yy,7,3,i%2?'#f7c477':'#b95d3d');
  if(i%3===0)rect(ctx,xx+2,yy-2,4,2,'#5d9b42');
 }
 // Cauda rosada e pedaços de peixe reconhecíveis acima do caldo.
 for(let j=0;j<15;j++){const w=3+Math.round(j*.75);rect(ctx,x+23-j*.25,y-26+j,w,2,'#963c65');rect(ctx,x+24-j*.25,y-26+j,Math.max(1,w-4),1,'#eb8c9b');}
 oval(ctx,x-15,y-5,15,8,'#9b425a');oval(ctx,x-15,y-6,11,5,'#edb0a2');
 for(let i=0;i<4;i++)rect(ctx,x-21+i*4,y-8,2,4,'#f6dbc0');
 for(let i=0;i<5;i++){const xx=x-48+i*21,yy=y-5+Math.sin(t*5+i)*3;oval(ctx,xx,yy,3,2,'#f9d18a');}
 rect(ctx,x+48,y-29,5,27,'#aab9c1');rect(ctx,x+49,y-31,3,8,'#e5eef0');oval(ctx,x+49,y-3,9,4,'#b8c9d3');
 vapor(ctx,x,y-19,t);
}
export function desenharDerrotaChefe(ctx,e,tempo,largura,altura){
 if(!e||e.ativa||tempo<0||!DERROTAS[e.fase])return;
 if(e.fase===1){
  if(tempo<1.2){desenharDerrotaPiranha(ctx,e,tempo,largura,altura);return;}
  const x=largura*.70,y=altura*.65;
  ctx.save();caldoPiranha(ctx,x,y,tempo);
  ctx.font='bold 17px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  rect(ctx,x-109,y+49,218,26,'#142033');ctx.fillStyle='#ffe6a4';ctx.fillText(DERROTAS[1],Math.round(x),Math.round(y+62));
  ctx.restore();return;
 }
 const x=largura*.70,y=altura*.65,t=clamp((tempo-.30)/.85),s=1-(1-t)**3;
 ctx.save();
 if(tempo<.30){
  desenharChefe(ctx,{...e,nivelAtaque:1,tempo:2.1,flashDano:tempo<.13?.1:0});
  faiscas(ctx,e.x+e.largura/2,e.y+e.altura/2,tempo,e.cor,14);
 }else if([2,4,7].includes(e.fase)){
  prato(ctx,x,y+13);
  if(t<1){
   const escala=1+(Math.min(.75,145/e.largura)-1)*s;const w=e.largura*escala,h=e.altura*escala;
   const xx=e.x+(x-w/2-e.x)*s,yy=e.y+(y-h/2-e.y)*s;
   desenharChefe(ctx,{...e,x:xx,y:yy,largura:w,altura:h,tempo:2.1,nivelAtaque:1,flashDano:0});
   olhoX(ctx,xx+w*.25,yy+h*.31);
  }else{
   if(e.fase===2)lagosta(ctx,x,y-4,tempo);
   if(e.fase===4)sushi(ctx,x,y-2,tempo);
   if(e.fase===7)espetos(ctx,x,y-1,tempo);
   tempero(ctx,x,y+13);vapor(ctx,x,y-26,tempo);
  }
 }else{
  if(tempo<1.55)pedacos(ctx,e,x,y,tempo);
  else sucata(ctx,x,y,tempo,e.fase);
  if(tempo<1.55)faiscas(ctx,x,y,tempo,e.cor,22);
 }
 if(tempo>=1.15){
  ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#142033';ctx.fillRect(Math.round(x-109),Math.round(y+39),218,23);
  ctx.fillStyle='#ffe6a4';ctx.fillText(DERROTAS[e.fase],Math.round(x),Math.round(y+50));
 }
 ctx.restore();
}

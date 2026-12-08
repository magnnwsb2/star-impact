import { DADOS_ARTE_CHEFES } from './DadosArteChefes.js?v=5.0.0';
// Arte original extraída dos conceitos aprovados. Decodificação uma vez por chefe.
const ARTE_BASE=new Map(),ARTE_QUADROS=new Map(),ARTE_CANVAS=new Map();
function decodificarArte(d){
 const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',b=[];let n=0,bits=0;
 for(const c of d.data){if(c==='=')break;const v=abc.indexOf(c);if(v<0)throw Error('Arte inválida');n=(n<<6)|v;bits+=6;if(bits>=8){bits-=8;b.push((n>>bits)&255);}}
 const pixels=new Uint8Array(d.len);let i=0,j=0;
 while(i<b.length){const c=b[i++],len=(c&127)+1;if(c&128){pixels.fill(b[i++],j,j+len);j+=len;}else{for(let k=0;k<len;k++)pixels[j++]=b[i++];}}
 let hash=0;for(let k=0;k<pixels.length;k++)hash=(hash+(k+1)*pixels[k])>>>0;
 if(j!==d.len||hash!==d.hash||d.w*d.h!==d.len)throw Error('Integridade da arte');
 const pal=d.pal.slice();
 // A capitânia da opção A recebe os violetas da opção B e mantém os metais claros.
 if(d.fase===6)for(let k=1;k<pal.length;k++){
   const [r,g,b]=rgbArte(pal[k]);if(r>g*1.14&&r>b*1.03&&r-g>12&&!(r>205&&g>165)){
     pal[k]=hexArte(r*.87,g*.78,Math.min(255,b*.9+r*.52));
   }
 }
 return {w:d.w,h:d.h,pal,pixels};
}
function rgbArte(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
function hexArte(r,g,b){return '#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');}
export function quadroArteChefe(fase,tempo=0,nivel=1,ferido=false,flash=false){
 const d=DADOS_ARTE_CHEFES[fase];if(!d)return null;
 const q=Math.floor(Math.max(0,tempo)*8)%4,key=[fase,q,nivel,!!ferido,!!flash].join(':');
 if(ARTE_QUADROS.has(key))return ARTE_QUADROS.get(key);
 if(!ARTE_BASE.has(fase))ARTE_BASE.set(fase,decodificarArte(d));
 const b=ARTE_BASE.get(fase),{w,h}=b,pixels=new Uint8Array(w*h),pal=b.pal.slice(),onda=[0,1,0,-1][q];
 // Movimento por região: cauda, barbatanas, tentáculos e cabos.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h;let dx=0,dy=0;
   if(fase===2&&v<.42)dx=onda*2*Math.sin(Math.PI*v/.42);
   if(fase===4&&v>.48)dx=onda*3*Math.sin(u*8)*Math.min(1,(v-.48)*3);
   if(fase===5&&u>.28)dy=onda*3*Math.sin(u*5)*Math.min(1,(u-.28)*3);
   if(fase===6)dy=onda*Math.sin(u*Math.PI)*(v<.35?-1:v>.65?1:0);
   if(fase===7&&u<.6&&v>.30)dy=onda*3*Math.sin(v*8)*(1-u/.6);
   if(fase===8&&u<.65)dy=onda*2*Math.sin(v*9)*(1-u/.65);
   const sx=Math.round(x-dx),sy=Math.round(y-dy);
   if(sx>=0&&sx<w&&sy>=0&&sy<h)pixels[y*w+x]=b.pixels[sy*w+sx];
 }
 // Reatores e canhões pulsam; desgaste em pequenas fissuras nos estágios finais.
 for(let i=1;i<pal.length;i++){
   let [r,g,b]=rgbArte(pal[i]);const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
   const energia=hi>145&&hi-lo>65;
   const luz=energia?(nivel-1)*.065+Math.max(0,onda)*.065:0;
   if(flash){r=r*.38+255*.62;g=g*.38+239*.62;b=b*.38+225*.62;}
   else{r+=r*luz;g+=g*luz;b+=b*luz;}
   pal[i]=hexArte(r,g,b);
 }
 const marca=pal.length;pal.push('#242133','#ad8798');
 if(ferido){
   for(const [cx,cy] of [[.62,.36],[.48,.57],[.77,.61]]){
     const xx=Math.round(w*cx),yy=Math.round(h*cy);
     for(let j=0;j<6;j++){const x=xx+j,y=yy+Math.floor(j*.7);
       if(x>0&&x<w-1&&y>0&&y<h-1&&pixels[y*w+x]&&pixels[y*w+x+1]&&pixels[(y+1)*w+x]){pixels[y*w+x]=marca;if(j%2===0)pixels[(y+1)*w+x]=marca+1;}
     }
   }
 }
 const a={w,h,pal,pixels,key};ARTE_QUADROS.set(key,a);return a;
}
function telaArte(a){
 if(ARTE_CANVAS.has(a.key))return ARTE_CANVAS.get(a.key);
 try{
   const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(a.w,a.h):typeof document!=='undefined'?document.createElement('canvas'):null;
   if(!c)return null;c.width=a.w;c.height=a.h;
   const ctx=c.getContext('2d');if(!ctx||typeof ctx.createImageData!=='function')return null;
   const img=ctx.createImageData(a.w,a.h),pal=a.pal.map(rgbArte);
   for(let i=0;i<a.pixels.length;i++){const v=a.pixels[i];if(!v)continue;const [r,g,b]=pal[v];img.data.set([r,g,b,255],i*4);}
   ctx.putImageData(img,0,0);ARTE_CANVAS.set(a.key,c);return c;
 }catch{return null;}
}
export function desenharArteChefe(ctx,e){
 const a=quadroArteChefe(e.fase,e.tempo,e.nivelAtaque,e.vida<=e.vidaMaxima*.35,e.flashDano>0);if(!a)return false;
 const c=typeof ctx.drawImage==='function'?telaArte(a):null;
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 if(c){ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,Math.round(e.largura),Math.round(e.altura));}
 else{
   // Fallback para Canvas sem ImageData e para testes.
   for(let y=0;y<a.h;y++){let x=0;while(x<a.w){const v=a.pixels[y*a.w+x];let fim=x+1;while(fim<a.w&&a.pixels[y*a.w+fim]===v)fim++;
     if(v){const u=Math.round(x*e.largura/a.w),r=Math.round(fim*e.largura/a.w),t=Math.round(y*e.altura/a.h),b=Math.round((y+1)*e.altura/a.h);if(r>u&&b>t){ctx.fillStyle=a.pal[v];ctx.fillRect(u,t,r-u,b-t);}}
     x=fim;}}
 }
 if(e.fase===6&&Math.floor(e.tempo)%4<2){ctx.strokeStyle='#8cf7ff';ctx.lineWidth=2;ctx.strokeRect(0,0,e.largura,e.altura);}
 ctx.restore();return true;
}

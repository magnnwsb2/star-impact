import { desenharArteChefe } from './ArteChefes.js?v=5.0.0';
// Sprites originais, baseados nas sete opções aprovadas. Matriz 72 x 54.
// Formas rasterizadas em pixels; quatro quadros de animação por estágio.
export const DESIGN_CHEFES={2:'A',3:'B',4:'B',5:'B',6:'A com cores de B',7:'A',8:'A'};
export const PALETAS_CHEFES={
 2:['#241d33','#5a3e4c','#a54b2c','#f88a2d','#ffd38a','#e5dbe9','#ff3d51','#fff2a2'],
 3:['#16233b','#304368','#587bad','#a8b7d5','#e6e2e2','#c1d3f0','#2bcfff','#e9ffff'],
 4:['#23163c','#493071','#853fc4','#b16ae3','#e7b0ff','#e4bf74','#23d5eb','#e9ffff'],
 5:['#18253b','#34445b','#627d9a','#a0b5c9','#e5ecf3','#4e8c88','#9af72a','#edffb5'],
 6:['#241b38','#47305f','#7851a1','#a982ce','#e8c9ff','#eac68a','#e548ff','#fff0fc'],
 7:['#28182e','#4c3558','#92335d','#e13d92','#ff9bca','#a4a7c1','#ff9f34','#fff2b5'],
 8:['#27182d','#4a2c47','#8b364b','#d2566a','#f0d4d5','#efba4e','#ff343d','#fff1ae']
};
const CACHE_CHEFES=new Map();
function montarChefe(fase,quadro,nivel,ferido){
 const p=PALETAS_CHEFES[fase],W=72,H=54,m=Array.from({length:H},()=>Array(W).fill(-1));
 const osc=[-1,0,1,0][quadro];
 const px=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)m[y][x]=c;};
 const rect=(x,y,w,h,c)=>{for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)px(i,j,c);};
 const poly=(pts,c)=>{
  const minY=Math.max(0,Math.floor(Math.min(...pts.map(a=>a[1])))),maxY=Math.min(H-1,Math.ceil(Math.max(...pts.map(a=>a[1]))));
  for(let y=minY;y<=maxY;y++){const cuts=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [a,b]=pts[i],[u,v]=pts[j];if((b>y+.5)!==(v>y+.5))cuts.push(a+(u-a)*(y+.5-b)/(v-b));
  }cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]-.5);x<cuts[i+1]-.5;x++)px(x,y,c);}
 };
 const oval=(cx,cy,rx,ry,c)=>{for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)px(x,y,c);};
 const orb=(x,y,r,c=6)=>{oval(x,y,r+2,r+2,0);oval(x,y,r,r,1);oval(x,y,r-1,r-1,c);oval(x-1,y-1,Math.max(1,r/2),Math.max(1,r/2),7);};
 const tube=(pts,r,c=2)=>{for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[u,v]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));for(let k=0;k<=n;k++){const a=k/n;oval(x+(u-x)*a,y+(v-y)*a,r+1,r+1,0);}}for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[u,v]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));for(let k=0;k<=n;k++){const a=k/n,xx=x+(u-x)*a,yy=y+(v-y)*a;oval(xx,yy,r,r,c);oval(xx,yy-1,Math.max(1,r-1),Math.max(1,r-2),3);}}for(let i=1;i<pts.length-1;i++)orb(...pts[i],Math.max(1,r-2),5);};
 const panel=(pts,inner)=>{poly(pts,0);poly(inner,2);};
 const gun=(x,y,w=16,h=8)=>{rect(x,y,w,h,0);rect(x+2,y+1,w-3,h-2,1);rect(x+3,y+1,w-5,2,5);rect(x+3,y+h-3,w-4,2,2);rect(x,y+1,3,h-2,6);rect(x,y+2,1,h-4,7);};
 const vent=(x,y,n=3)=>{rect(x-1,y-1,n*3+1,5,0);for(let i=0;i<n;i++){rect(x+i*3,y,2,3,6);px(x+i*3,y,7);}};
 if(fase===2){
  // A: escorpião industrial laranja, cauda arqueada e pinças articuladas.
  const cauda=[[54,34],[64,25],[64,15],[58,7],[47,5],[36,8+osc]];
  tube(cauda,5,2);for(let i=1;i<cauda.length;i++){const [x,y]=cauda[i];rect(x-3,y-3,6,5,3);rect(x-2,y-3,4,1,4);px(x+2,y+1,5);}
  gun(23,5+osc,16,8);
  for(let i=0;i<4;i++){const x=32+i*9;tube([[x,34],[x+3,42+osc*(i%2?1:-1)],[x+1,51]],3,2);poly([[x-2,49],[x+4,48],[x+1,54]],5);}
  tube([[31,28],[18,23],[11,24]],4);tube([[31,37],[18,44],[11,43]],4);
  for(const y of [22,43]){poly([[0,y-7],[10,y-10],[18,y-6],[19,y+3],[11,y+8],[0,y+7],[7,y+1],[3,y-2]],0);poly([[2,y-6],[10,y-8],[16,y-4],[16,y+2],[11,y+5],[7,y+1],[5,y-2]],3);poly([[0,y-7],[8,y-6],[6,y-2],[0,y]],5);poly([[0,y+7],[10,y+4],[6,y+1],[0,y+4]],5);}
  panel([[19,27],[28,18],[47,17],[58,23],[61,34],[51,41],[30,42],[19,35]],[[21,28],[30,20],[46,19],[56,25],[58,33],[50,39],[31,40],[21,34]]);
  poly([[24,26],[31,21],[45,21],[54,25],[47,29],[30,28]],3);poly([[30,21],[45,21],[50,23],[32,24]],4);
  for(let x=34;x<53;x+=8){rect(x,29,2,9,0);vent(x+2,32,1);px(x+2,30,5);}rect(22,29,8,3,0);rect(23,29,5,2,6);px(24,29,7);
 }else if(fase===3){
  // B: casco de leviatã em placas prateadas e reatores azuis.
  oval(43,28,28,20,0);oval(43,28,25,17,1);
  for(let i=0;i<5;i++){const x=25+i*8;poly([[x-13,23],[x-5,10],[x+1,3+i%2],[x+5,11],[x+10,18],[x+8,32],[x+1,38],[x-4,30]],0);poly([[x-11,23],[x-4,12],[x+1,7],[x+3,13],[x+8,19],[x+6,29],[x+1,35],[x-2,28]],3);poly([[x-11,23],[x-4,12],[x+1,7],[x+3,13],[x+5,18],[x-3,17]],4);rect(x+5,23,2,6,6);px(x+3,26,5);}
  for(let i=0;i<4;i++){const x=29+i*9;poly([[x-6,35],[x+7,34],[x+7,46],[x,51],[x-5,43]],0);poly([[x-4,37],[x+5,36],[x+5,44],[x,48],[x-3,42]],2);vent(x-2,40,2);}
  gun(1,24,24,10);gun(9,39,20,8);poly([[1,19],[13,11],[23,10],[30,15],[18,22],[7,22]],4);
  orb(45,35,6);for(const y of [19,30]){rect(65,y,7,8,1);rect(67,y+1,5,6,6);rect(70,y+2,2,4,7);}
 }else if(fase===4){
  // B: medusa de cúpula blindada, halo e tentáculos com ventosas.
  for(let i=0;i<6;i++){const x=17+i*8,dy=osc*(i%2?2:-2);const pts=[[x,28],[x-5,35],[x-9,43+dy],[x-4,49+dy],[x+3,45+dy]];
   tube(pts,3,2);for(const [a,b] of pts.slice(1))orb(a,b,1,6);}
  oval(38,20,30,19,0);oval(38,20,27,16,2);oval(38,19,23,13,1);oval(38,19,19,10,6);oval(38,19,11,7,2);orb(38,18,5);
  for(let i=0;i<5;i++){const x=14+i*11;poly([[x,26],[x+5,8],[x+8,7],[x+5,27]],3);rect(x+1,25,3,3,5);px(x+2,25,7);}
  poly([[7,24],[14,28],[25,26],[36,29],[50,26],[65,23],[62,31],[47,34],[25,34],[11,32]],0);
  for(let i=0;i<5;i++)orb(15+i*10,28,2);
  for(let i=0;i<40;i++){const a=i*Math.PI/20;px(38+Math.cos(a)*29,7+Math.sin(a)*4,5);}
  poly([[35,5],[38,0],[41,5],[38,9]],6);px(38,4,7);
 }else if(fase===5){
  // B: serpente metálica com espinha ondulante e barbatanas verdes.
  const pts=Array.from({length:10},(_,i)=>[12+i*6,27+Math.sin(i*.65+quadro*Math.PI/2)*8]);
  tube(pts,5,1);
  for(let i=pts.length-1;i>=1;i--){const [x,y]=pts[i];poly([[x-5,y-3],[x+1,y-10],[x+6,y-14],[x+4,y-4]],0);poly([[x-3,y-4],[x+2,y-9],[x+5,y-12],[x+3,y-4]],6);poly([[x-5,y-5],[x+4,y-6],[x+6,y],[x+3,y+5],[x-4,y+3]],3);rect(x-3,y-4,5,2,4);orb(x+1,y+2,1,6);}
  const y=pts[0][1];poly([[0,y-3],[9,y-10],[21,y-9],[26,y-2],[20,y+8],[8,y+10],[1,y+5],[8,y+3],[2,y]],0);poly([[1,y-3],[10,y-8],[20,y-7],[24,y-2],[14,y+1],[5,y]],4);poly([[2,y+5],[9,y+9],[20,y+6],[15,y+3],[6,y+3]],3);rect(6,y-4,8,2,6);px(8,y-4,7);for(let x=5;x<14;x+=3){px(x,y+1,7);px(x,y+4,7);}
 }else if(fase===6){
  // A com paleta B: capitânia imperial marfim/violeta.
  for(const lado of [-1,1]){const cy=27;poly([[24,cy],[39,cy+lado*20],[67,cy+lado*26],[62,cy+lado*11],[49,cy+lado*5]],0);poly([[28,cy],[41,cy+lado*18],[64,cy+lado*24],[59,cy+lado*12],[48,cy+lado*6]],5);poly([[36,cy+lado*4],[43,cy+lado*17],[60,cy+lado*20],[56,cy+lado*12]],2);rect(47,cy+lado*15-2,8,4,6);gun(18,cy+lado*13-3,14,6);}
  panel([[0,26],[13,16],[46,13],[70,23],[71,31],[46,41],[13,38]],[[2,26],[15,18],[46,15],[68,24],[69,30],[46,39],[15,36]]);
  poly([[3,26],[16,20],[43,17],[66,24],[53,27],[19,27]],5);rect(13,29,46,6,1);for(let x=12;x<65;x+=9)vent(x,30,2);
  for(let i=0;i<3;i++){rect(25+i*7,13-i*3,9,8,0);rect(26+i*7,14-i*3,7,4,3);vent(27+i*7,15-i*3,2);}
  orb(48,27,9);oval(48,27,5,5,6);oval(48,27,2+quadro%2,2+quadro%2,7);gun(6,24,18,7);
 }else if(fase===7){
  // A: Kraken com tentáculos blindados e canhões nas extremidades.
  for(let i=0;i<5;i++){const y=10+i*9,dy=osc*(i%2?2:-2);const pts=[[43,26],[34,y],[22,y+dy],[13,y+dy+(i%2?4:-3)],[6,y+dy]];
    tube(pts,4,1);for(const [x,z] of pts.slice(1,4))orb(x,z,2,6);if(i%2===0)gun(0,y+dy-3,13,7);}
  oval(45,24,25,21,0);oval(45,24,22,18,2);poly([[24,18],[36,8],[53,5],[64,12],[65,20],[52,16],[36,19]],3);poly([[27,17],[37,10],[48,8],[55,10],[40,13]],4);
  for(let i=0;i<4;i++){const x=39+i*6;rect(x,19,3,17,1);rect(x,20,2,12,5);}
  orb(58,27,7);vent(53,9,3);gun(30,1,16,7);gun(18,9,15,7);
  poly([[21,20],[35,17],[33,23],[24,25]],0);rect(24,21,7,2,6);px(26,21,7);
 }else if(fase===8){
  // A: rainha Medusa com rosto metálico, coroa e núcleo carmesim.
  for(let i=0;i<6;i++){const y=4+i*9,dy=osc*(i%2?2:-2);const pts=[[53,27],[62,y],[48,y+dy],[32,y+dy],[15,y+dy+3]];
    tube(pts,3,1);for(const [x,z] of pts.slice(1,4))orb(x,z,1,6);poly([[15,y+dy+3],[7,y+dy],[10,y+dy+6],[15,y+dy+7]],5);}
  oval(46,26,24,21,0);oval(46,26,21,18,1);oval(46,26,17,15,2);oval(46,26,13,12,6);oval(43,23,6,6,3);oval(42,22,3+quadro%2,3+quadro%2,7);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=46+Math.cos(a)*19,y=26+Math.sin(a)*16;rect(x-2,y-2,5,5,5);}
  poly([[10,17],[15,9],[29,10],[36,18],[34,34],[25,43],[14,40],[10,35],[13,31],[6,29],[12,24]],0);
  poly([[13,17],[17,12],[28,12],[33,19],[30,32],[24,39],[15,37],[14,34],[16,30],[10,28],[14,24]],4);
  poly([[15,18],[28,16],[30,24],[24,28],[18,25]],1);rect(15,21,10,2,6);px(18,21,7);rect(14,33,7,2,2);poly([[11,16],[10,4],[18,10],[20,0],[26,10],[34,2],[31,15],[23,18]],5);orb(22,11,2,6);
 }
 // Dano visível e sinal de carga nos estágios superiores.
 if(ferido){for(const [x,y] of [[40,22],[49,31],[30,35]])for(let i=0;i<4;i++)if(m[y+i]?.[x+i]>=0)px(x+i,y+i,0);}
 if(nivel>1){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y][x]===6&&((x+y+quadro)%5===0||nivel===3&&(x+y)%3===0))m[y][x]=7;}
 return m;
}
export function quadroChefe(fase,tempo,nivel=1,ferido=false){
 const q=Math.floor(tempo*8)%4,key=[fase,q,nivel,ferido].join(':');
 if(!CACHE_CHEFES.has(key))CACHE_CHEFES.set(key,montarChefe(fase,q,nivel,ferido));
 return CACHE_CHEFES.get(key);
}
export function desenharChefe(ctx,e){
 if(desenharArteChefe(ctx,e))return;
 const m=quadroChefe(e.fase,e.tempo,e.nivelAtaque,e.vida<=e.vidaMaxima*.35),p=PALETAS_CHEFES[e.fase];
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 for(let y=0;y<54;y++){let x=0;while(x<72){const c=m[y][x];let fim=x+1;while(fim<72&&m[y][fim]===c)fim++;
 if(c>=0){const a=Math.round(x*e.largura/72),b=Math.round(fim*e.largura/72),u=Math.round(y*e.altura/54),v=Math.round((y+1)*e.altura/54);
 ctx.fillStyle=e.flashDano>0&&c!==0?'#fff4e5':p[c];ctx.fillRect(a,u,b-a,v-u);}x=fim;}}
 if(e.fase===6&&Math.floor(e.tempo)%4<2){ctx.strokeStyle='#8cf7ff';ctx.lineWidth=2;ctx.strokeRect(0,0,e.largura,e.altura);}
 ctx.restore();
}

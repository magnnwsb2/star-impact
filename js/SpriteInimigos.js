// Cinco silhuetas originais rasterizadas em pixels de 2x2.
export const MODELOS_INIMIGOS={
 verde:{w:20,h:14,vida:2,vel:125,dano:15,pontos:100,cor:'#61dc91',paleta:['#143b37','#286b53','#61dc91','#b9ffd1']},
 azul:{w:22,h:16,vida:3,vel:112,dano:15,pontos:150,cor:'#5aafff',paleta:['#1b304c','#345c99','#5aafff','#bde7ff']},
 laranja:{w:26,h:18,vida:5,vel:92,dano:20,pontos:250,cor:'#ffa44a',paleta:['#492b35','#9a4a28','#ffa44a','#ffe0a0']},
 vermelho:{w:28,h:20,vida:7,vel:105,dano:25,pontos:350,cor:'#ff607c',paleta:['#421d36','#922d49','#ff607c','#ffb4b9']},
 dourado:{w:38,h:28,vida:10,vel:105,dano:30,pontos:650,cor:'#f6d46b',paleta:['#40313e','#94723b','#f6d46b','#fff4c4']}
};
const SILHUETAS={
 verde:[[0,.5],[.18,.32],[.40,.29],[.65,.03],[.81,.05],[.72,.32],[.96,.38],[.96,.62],[.72,.68],[.81,.95],[.65,.97],[.40,.71],[.18,.68]],
 azul:[[0,.5],[.17,.31],[.31,.25],[.38,.05],[.76,.05],[.95,.23],[.85,.34],[1,.40],[1,.60],[.85,.66],[.95,.77],[.76,.95],[.38,.95],[.31,.75],[.17,.69]],
 laranja:[[0,.32],[.12,.19],[.33,.19],[.33,.04],[.78,.04],[.94,.17],[.94,.32],[1,.32],[1,.68],[.94,.68],[.94,.83],[.78,.96],[.33,.96],[.33,.81],[.12,.81],[0,.68]],
 vermelho:[[0,.50],[.21,.35],[.10,.04],[.35,.12],[.55,.29],[.72,.03],[.91,.12],[.82,.35],[1,.42],[1,.58],[.82,.65],[.91,.88],[.72,.97],[.55,.71],[.35,.88],[.10,.96],[.21,.65]],
 dourado:[[0,.42],[.16,.31],[.20,.12],[.42,.12],[.48,0],[.78,0],[.96,.16],[.86,.30],[1,.36],[1,.64],[.86,.70],[.96,.84],[.78,1],[.48,1],[.42,.88],[.20,.88],[.16,.69],[0,.58]]
};
function rasterizarNave(tipo,cfg){
 const {w,h}=cfg,poly=SILHUETAS[tipo].map(([x,y])=>[x*w,y*h]);
 const m=Array.from({length:h},()=>Array(w).fill('.'));
 const bordas=Array.from({length:h},()=>Array(w).fill(false));
 function dentro(x,y){let a=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [px,py]=poly[i],[qx,qy]=poly[j];if((py>y)!==(qy>y)&&x<(qx-px)*(y-py)/(qy-py)+px)a=!a;}return a;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!dentro(x+.5,y+.5))continue;
   const borda=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!dentro(x+.5+dx,y+.5+dy));
   bordas[y][x]=borda;m[y][x]=borda?'O':y<h*.34?'L':y<h*.61?'C':'S';
 }
 function caixa(x,y,a,b,c){for(let j=Math.floor(y);j<Math.max(Math.floor(y)+1,Math.floor(y+b));j++)for(let i=Math.floor(x);i<Math.max(Math.floor(x)+1,Math.floor(x+a));i++)if(m[j]?.[i]&&m[j][i]!=='.'&&!bordas[j][i])m[j][i]=c;}
 caixa(w*.24,h*.36,w*.25,h*.27,'O');caixa(w*.27,h*.39,w*.17,h*.16,'B');caixa(w*.28,h*.39,w*.06,1,'W');
 caixa(w*.65,h*.30,w*.12,h*.40,'O');caixa(w*.68,h*.35,w*.06,h*.30,'M');
 if(tipo!=='verde'){for(const y of [.17,.72]){caixa(w*.43,h*y,w*.26,h*.10,'S');caixa(w*.45,h*y,w*.12,1,'L');}}
 if(tipo==='laranja'||tipo==='dourado'){for(const y of [.26,.65]){caixa(w*.10,h*y,w*.27,h*.12,'O');caixa(w*.13,h*y,w*.15,h*.06,'W');}}
 if(tipo==='vermelho'){caixa(w*.52,h*.39,w*.13,h*.20,'O');caixa(w*.55,h*.43,w*.07,h*.12,'W');}
 if(tipo==='dourado'){caixa(w*.43,h*.35,w*.20,h*.30,'O');caixa(w*.46,h*.39,w*.14,h*.22,'M');caixa(w*.49,h*.43,w*.08,h*.12,'W');}
 return m.map(l=>l.join(''));
}
export const SPRITES_INIMIGOS=Object.fromEntries(Object.entries(MODELOS_INIMIGOS).map(([tipo,cfg])=>[tipo,rasterizarNave(tipo,cfg)]));
export function desenharInimigoComum(ctx,e){
 const cfg=MODELOS_INIMIGOS[e.tipo],m=SPRITES_INIMIGOS[e.tipo];
 const [O,S,C,L]=cfg.paleta,p={O,S,C,L,B:'#8ff5ff',W:'#f6ffff',M:'#f6b35b'};
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 for(let y=0;y<cfg.h;y++)for(let x=0;x<cfg.w;x++){
   const c=m[y][x];if(c==='.')continue;
   ctx.fillStyle=e.reviverEm>0?'#bc84f5':e.flashDano>0&&c!=='O'?'#fff1d5':p[c];
   if(e.reviverEm>0&&(x+y+Math.floor(e.tempo*12))%3!==0)continue;
   const x0=Math.round(x*e.largura/cfg.w),x1=Math.round((x+1)*e.largura/cfg.w);
   const y0=Math.round(y*e.altura/cfg.h),y1=Math.round((y+1)*e.altura/cfg.h);
   ctx.fillRect(x0,y0,x1-x0,y1-y0);
 }
 if(e.reviverEm>0){ctx.fillStyle='#bc84f5';ctx.fillRect(0,-7,e.largura*(1-e.reviverEm/2),4);ctx.restore();return;}
 if(e.avisoMutacao>0){ctx.fillStyle='#b6fff4';ctx.fillRect(0,-12,e.largura,2);ctx.fillRect(0,e.altura+2,e.largura,2);}
 ctx.fillStyle='#ff9a52';ctx.fillRect(e.largura,Math.floor(e.altura/2)-2,4+Math.floor(e.tempo*12)%3*2,4);
 ctx.fillStyle=e.recarga<=.3?(e.miniBoss&&(e.rajada+1)%3===0?'#e3a0ff':'#fff6b1'):cfg.cor;ctx.fillRect(0,Math.floor(e.altura/2)-2,4,4);
 ctx.fillStyle='#263047';ctx.fillRect(0,-7,e.largura,4);
 ctx.fillStyle=cfg.cor;ctx.fillRect(0,-7,e.largura*e.vida/e.vidaMaxima,4);
 ctx.restore();
}

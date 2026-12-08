// A mesma grade é utilizada no desenho e na colisão do ataque especial.
export function gradeLaser(largura,altura){
  const feixes=[],esp=12;
  const colunas=Math.max(1,Math.floor(largura/150)),linhas=Math.max(1,Math.floor(altura/150));
  for(let i=1;i<colunas;i++)feixes.push({x:Math.round(i*largura/colunas)-esp/2,y:0,largura:esp,altura});
  for(let i=1;i<linhas;i++)feixes.push({x:0,y:Math.round(i*altura/linhas)-esp/2,largura,altura:esp});
  return feixes;
}
export function desenharGradeLaser(ctx,largura,altura,especial){
  if(!especial)return;
  const aviso=especial==='aviso';
  ctx.save();
  for(const b of gradeLaser(largura,altura)){
    ctx.fillStyle=aviso?'rgba(255,120,110,.24)':'rgba(255,55,102,.78)';
    ctx.fillRect(b.x,b.y,b.largura,b.altura);
    ctx.fillStyle=aviso?'#ffbe68':'#fff3f0';
    if(b.largura===12)ctx.fillRect(b.x+5,b.y,2,b.altura);
    else ctx.fillRect(b.x,b.y+5,b.largura,2);
  }
  ctx.restore();
}
const LETRAS_FOGOS={
 F:['11111','10000','10000','11110','10000','10000','10000'],
 A:['01110','10001','10001','11111','10001','10001','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 P:['11110','10001','10001','11110','10000','10000','10000'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 '!':['00100','00100','00100','00100','00100','00000','00100']
};
export const FRASE_FOGOS='FASE COMPLETADA!';
export function pontosFogos(largura,altura){
  const passo=Math.max(1,Math.min(7,Math.floor((largura-40)/(FRASE_FOGOS.length*6))));
  const inicio=(largura-FRASE_FOGOS.length*6*passo+passo)/2;
  const y0=altura*.39-3*passo,pontos=[];
  for(let i=0;i<FRASE_FOGOS.length;i++){
    const l=LETRAS_FOGOS[FRASE_FOGOS[i]];if(!l)continue;
    for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(l[y][x]==='1')pontos.push({x:inicio+(i*6+x)*passo,y:y0+y*passo,i});
  }
  return pontos;
}
const CORES_FOGOS=['#ffcf67','#ff779d','#82eaff','#a5ffb5','#ce9cff'];
export function desenharFogos(ctx,largura,altura,tempo){
  ctx.save();
  for(let i=0;i<7;i++){
    const t=tempo-i*.20;if(t<0||t>1.6)continue;
    const x=largura*(.12+(i*37%76)/100),y=altura*(.17+(i*19%53)/100);
    for(let j=0;j<24;j++){
      const ang=j*Math.PI/12+i*.4,r=t*(46+(j%4)*22);
      ctx.globalAlpha=Math.max(0,1-t/1.6);ctx.fillStyle=CORES_FOGOS[(i+j)%5];
      ctx.fillRect(Math.round(x+Math.cos(ang)*r),Math.round(y+Math.sin(ang)*r+t*t*13),3,3);
    }
  }
  ctx.globalAlpha=1;
  for(const [k,p] of pontosFogos(largura,altura).entries()){
    const t=Math.max(0,Math.min(1,(tempo-.25-(k%9)*.035)/.75));
    if(t===0)continue;
    const cx=largura*(.18+(p.i%5)*.16),cy=altura*(.13+(p.i%3)*.18),s=1-(1-t)**3;
    const x=cx+(p.x-cx)*s,y=cy+(p.y-cy)*s;
    ctx.fillStyle=CORES_FOGOS[p.i%5];ctx.fillRect(Math.round(x),Math.round(y),5,5);
    ctx.fillStyle='#fff7dc';ctx.fillRect(Math.round(x)+1,Math.round(y)+1,2,2);
  }
  ctx.restore();
}

// Blocos de cenário: as mesmas dimensões são usadas para desenho e colisão.
export function terreno(fase, tempo, largura, altura) {
  if (fase === 1 || fase===4 || fase===6) return [];
  const blocos = [];
  const passo = 100, distancia = tempo * 65;
  const inicio = Math.floor(distancia / passo);
  const inferior = fase === 9 ? [40,65,40,100,60,40,90,40,70,40] : fase === 2 ? [38,38,65,100,64,36,36,78,110,55] : [42,42,90,90,42,42,120,120,42,42];
  const superior = fase === 9 ? [0,0,50,0,0,70,0,0,40,0] : fase === 2 ? [0,0,0,40,40,0,0,0,0,0] : [45,95,95,45,45,105,45,45,80,45];
  for (let i=0; i<=Math.ceil(largura/passo)+1; i++) {
    const indice=(inicio+i)%inferior.length;
    const x=i*passo-distancia%passo;
    if(![2,5,7,9].includes(fase)){
      blocos.push({x,y:altura-inferior[indice],largura:passo,altura:inferior[indice],lado:'baixo',id:inicio+i});
      if(superior[indice])blocos.push({x,y:0,largura:passo,altura:superior[indice],lado:'cima',id:inicio+i});
    }else{
      const proximo=(indice+1)%inferior.length;
      for(let j=0;j<10;j++){
        const t=(j+.5)/10,ruido=Math.sin((inicio+i)*2.3+j*.74)*5;
        for(const [perfil,lado] of [[inferior,'baixo'],[superior,'cima']]){
          const a=perfil[indice],b=perfil[proximo];
          const h=Math.max(0,Math.min(120,Math.round((a+(b-a)*t+(a||b?ruido:0))/2)*2));
          if(h>0)blocos.push({x:x+j*10,y:lado==='cima'?0:altura-h,largura:10,altura:h,lado,id:(inicio+i)*10+j});
        }
      }
    }
  }
  if(fase===9){
    const dist=tempo*120;
    for(let i=0;i<4;i++){
      const x=((i*290-dist)%(largura+250)+largura+250)%(largura+250)+90;
      const cima=i%2===0;
      blocos.push({x,y:cima?0:altura-170,largura:28,altura:170,lado:cima?'cima':'baixo',fogo:true});
    }
  }
  return blocos;
}

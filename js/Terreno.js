// Blocos de cenário: as mesmas dimensões são usadas para desenho e colisão.
export function terreno(fase, tempo, largura, altura) {
  if (fase === 1) return [];
  const blocos = [];
  const passo = 100, distancia = tempo * 65;
  const inicio = Math.floor(distancia / passo);
  const inferior = fase === 2 ? [38,38,65,100,64,36,36,78,110,55] : [42,42,90,90,42,42,120,120,42,42];
  const superior = fase === 2 ? [0,0,0,40,40,0,0,0,0,0] : [45,95,95,45,45,105,45,45,80,45];
  for (let i=0; i<=Math.ceil(largura/passo)+1; i++) {
    const indice=(inicio+i)%inferior.length;
    const x=i*passo-distancia%passo;
    blocos.push({x,y:altura-inferior[indice],largura:passo,altura:inferior[indice],lado:'baixo'});
    if(superior[indice]) blocos.push({x,y:0,largura:passo,altura:superior[indice],lado:'cima'});
  }
  return blocos;
}

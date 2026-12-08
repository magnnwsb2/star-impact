// Composições originais Star Impact, em notas MIDI (0–127), sintetizadas por Web Audio.
// Cada tema tem melodia própria, progressão de baixos, timbre e andamento.
const tema=(nome,bpm,raizes,melodia,timbre='square',ritmo='arcade',loop=true)=>({
 nome,bpm,raizes,melodia,timbre,ritmo,loop
});
export const TEMAS={
 menu:tema('Sinal das estrelas',112,[48,44,46,43],[72,-1,79,-1,77,75,72,67,68,-1,75,77,79,82,79,-1,70,74,77,74,70,65,67,-1,71,74,79,77,74,71,67,-1],'triangle','leve'),
 fase1:tema('Rota das estrelas',136,[48,44,46,43],[72,75,79,84,79,75,77,79,68,72,75,80,79,75,72,-1,70,74,77,82,81,77,74,70,67,71,74,79,77,74,71,67]),
 fase2:tema('Mar de magma',148,[45,45,41,43],[69,69,72,75,76,-1,75,72,69,76,77,76,72,69,67,-1,65,69,72,77,76,72,69,65,67,70,74,79,77,74,70,67],'sawtooth','pesado'),
 fase3:tema('Portões de aço',128,[50,50,46,48],[74,69,74,77,76,74,69,-1,74,74,81,77,76,72,69,70,70,65,70,74,72,70,65,-1,72,67,72,76,79,76,72,67],'square','pesado'),
 fase4:tema('Maré astral',100,[53,49,51,48],[77,-1,80,84,-1,87,84,-1,73,76,-1,80,85,84,-1,80,75,-1,79,82,86,-1,82,79,72,76,79,-1,84,82,79,-1],'sine','leve'),
 fase5:tema('Cristais errantes',142,[52,48,50,47],[76,83,88,83,79,83,86,83,72,79,84,79,76,79,83,79,74,81,86,81,78,81,84,81,71,78,83,78,75,78,81,78],'triangle','arcade'),
 fase6:tema('Órbita imperial',118,[48,48,44,43],[72,-1,72,79,77,75,72,-1,84,82,79,75,79,-1,72,-1,68,-1,75,80,79,75,72,-1,67,71,74,79,77,74,71,67],'square','marcha'),
 fase7:tema('Abismo pulsante',110,[42,41,45,44],[66,-1,67,72,73,-1,67,66,65,68,-1,71,72,68,65,-1,69,72,75,76,75,-1,72,69,68,71,74,80,77,74,71,68],'sawtooth','pesado'),
 fase8:tema('Coração da máquina',132,[47,43,45,42],[71,74,78,83,81,78,74,71,67,71,74,79,83,79,74,71,69,72,76,81,84,81,76,72,66,70,73,78,81,78,73,70],'triangle','marcha'),
 fase9:tema('Fuga das ruínas',174,[48,51,46,43],[84,79,84,87,89,87,84,79,87,82,87,91,89,87,82,79,82,77,82,86,89,86,82,77,79,83,86,91,89,86,83,79],'square','rapido'),
 boss1:tema('Mandíbulas cósmicas',160,[48,49,46,43],[72,78,75,72,73,79,76,73,70,76,74,70,67,73,71,67,84,83,78,75,72,75,78,79,82,76,74,70,79,73,71,67],'square','rapido'),
 boss2:tema('Ferrão de fogo',166,[45,44,41,40],[69,76,69,75,68,75,68,74,65,72,65,71,64,71,64,70,81,80,76,75,69,75,76,78,77,76,72,71,64,70,71,73],'sawtooth','pesado'),
 boss3:tema('Cerco do couraçado',144,[50,50,46,49],[74,74,81,80,77,74,73,74,86,81,80,77,76,74,73,-1,70,70,77,76,74,70,69,70,73,79,82,85,82,79,76,73],'square','marcha'),
 boss4:tema('Olho da nebulosa',138,[53,47,51,48],[77,84,80,87,83,80,77,-1,71,78,74,81,78,74,71,-1,75,82,79,86,82,79,75,78,72,79,76,84,81,79,76,72],'triangle','arcade'),
 boss5:tema('Serpente de cromo',172,[52,51,48,47],[76,79,82,83,82,79,76,75,75,78,81,82,81,78,75,74,72,75,78,79,78,75,72,71,71,74,77,78,77,74,71,70],'square','rapido'),
 boss6:tema('Almirante imperial',150,[48,44,46,43],[72,72,79,84,82,79,77,75,68,68,75,80,79,75,73,72,70,70,77,82,81,77,75,74,67,71,74,79,86,83,79,74],'sawtooth','marcha'),
 boss7:tema('Kraken desperta',146,[42,42,41,45],[66,73,72,67,66,78,73,72,66,67,73,79,78,73,67,66,65,72,71,66,65,77,72,71,69,76,75,70,69,81,76,75],'sawtooth','pesado'),
 boss8:tema('A última coroa',158,[47,43,45,42],[71,78,83,86,85,83,78,74,67,74,79,83,86,83,79,74,69,76,81,84,88,84,81,76,66,73,78,82,85,82,78,73,83,82,78,74,71,74,78,83,79,78,74,71,67,71,74,79,81,80,76,72,69,72,76,81,78,77,73,70,66,70,73,78],'square','rapido'),
 faseCompleta:tema('Setor conquistado',144,[48,53,55,60],[72,76,79,84,77,81,84,89,79,83,86,91,84,88,91,96],'triangle','marcha',false),
 vitoria:tema('Além das estrelas',116,[48,53,55,48],[72,76,79,84,79,76,72,-1,77,81,84,89,84,81,77,-1,79,83,86,91,86,83,79,83,84,88,91,96,91,88,84,-1],'triangle','marcha',false),
 gameover:tema('Último sinal',84,[45,41,40,45],[81,-1,76,-1,72,-1,69,-1,77,-1,72,-1,69,-1,65,-1,76,-1,71,-1,68,-1,64,-1,69,-1,-1,-1,57,-1,-1,-1],'triangle','leve',false)
};
export function temaDoJogo(jogo){
 const pausado=jogo.estado==='pausa',estado=pausado?jogo.estadoAnterior:jogo.estado;
 let id='menu',nivel=1;
 if(estado==='gameover'||estado==='vitoria')id=estado;
 else if(estado==='saida_fase')id='faseCompleta';
 else if(estado==='intro_fase'||estado==='jogando'){
  if(jogo.chefe?.ativa){id='boss'+jogo.fase;nivel=jogo.chefe.especial?4:Math.max(1,Math.min(3,jogo.chefe.nivelAtaque||1));}
  else id='fase'+jogo.fase;
 }
 return {id:TEMAS[id]?id:'menu',nivel,pausado};
}
const hz=n=>440*2**((n-69)/12);
export class Musicas{
 constructor(){this.ativo=true;this.ctx=null;this.saida=null;this.vozes=new Set();this.id=null;this.passo=0;this.proximo=null;this.terminou=false;}
 interromper(){
  const c=this.ctx;
  for(const v of this.vozes){try{v.g.gain.cancelScheduledValues(c.currentTime);v.g.gain.setValueAtTime(.0001,c.currentTime);v.o.stop(c.currentTime+.012);}catch{}}
  this.vozes.clear();this.proximo=null;
 }
 alternar(){this.ativo=!this.ativo;if(!this.ativo)this.interromper();return this.ativo;}
 nota(n,t,d,tipo,volume,fim=null){
  if(n<0)return;
  const c=this.ctx;
  try{
   const o=c.createOscillator(),g=c.createGain(),v={o,g};o.type=tipo;
   o.frequency.setValueAtTime(hz(n),t);
   if(fim!==null)o.frequency.exponentialRampToValueAtTime(hz(fim),t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(.012,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(this.saida);this.vozes.add(v);
   o.onended=()=>{this.vozes.delete(v);o.disconnect();g.disconnect();};
   o.start(t);o.stop(t+d+.015);
  }catch{}
 }
 tocarPasso(a,p,t,d,nivel){
  const n=a.melodia[p],r=a.raizes[Math.floor(p/8)%a.raizes.length],i=p%8;
  const urgente=nivel===4;
  // O baixo, arpejo e percussão complementam cada melodia.
  this.nota(n,t,d*(urgente?.45:.88),urgente?'triangle':a.timbre,.065);
  if(i%2===0)this.nota(r-12+(i===6?7:0),t,d*1.65,'triangle',.10);
  if(a.ritmo==='leve'||i%2===1)this.nota(r+[12,19,24,19][p%4],t,d*.65,'sine',.040);
  if(a.ritmo!=='leve'&&(i===0||i===4||(a.ritmo==='rapido'&&i===6)))this.nota(42,t,.075,'sine',.11,27);
  if(a.ritmo!=='leve'&&(i===2||i===6||nivel>=3&&i%2===1))this.nota(78,t,.035,'triangle',.022,51);
  if(nivel>=2&&i%2===0)this.nota(n<0?-1:n-12,t,d*.70,'square',.025);
  if(urgente&&i%2===0)this.nota(81-(i%4)*3,t,.065,'square',.028);
 }
 atualizar(jogo,ctx,visivel=true){
  const {id,nivel,pausado}=temaDoJogo(jogo);
  if(this.id!==id){this.interromper();this.id=id;this.passo=0;this.terminou=false;}
  if(this.ctx!==ctx){this.interromper();try{this.saida?.disconnect();}catch{}this.ctx=ctx;this.saida=null;}
  if(!this.ativo||pausado||!visivel||!ctx||ctx.state!=='running'){if(this.proximo!==null||this.vozes.size)this.interromper();return;}
  if(this.terminou)return;
  try{
   if(!this.saida){this.saida=ctx.createGain();this.saida.gain.value=.42;this.saida.connect(ctx.destination);}
   const a=TEMAS[id],agora=ctx.currentTime,tempo=a.bpm*(1+.12*(nivel-1)),d=60/tempo/2;
   if(this.proximo===null||this.proximo<agora-.12)this.proximo=agora+.015;
   let limite=0;
   while(this.proximo<agora+.10&&limite++<8){
    this.tocarPasso(a,this.passo,this.proximo,d,nivel);this.proximo+=d;this.passo++;
    if(this.passo>=a.melodia.length){if(a.loop)this.passo=0;else{this.terminou=true;break;}}
   }
  }catch{}
 }
}

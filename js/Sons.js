// Efeitos originais sintetizados por Web Audio. Sem arquivos externos.
const EFEITOS={
 normal:[[740,260,.075,'square',.045]],rapida:[[960,420,.055,'square',.032]],
 laser:[[1200,180,.22,'sawtooth',.055]],missil:[[220,68,.23,'triangle',.085]],
 triplo:[[760,320,.09,'square',.05]],plasma:[[500,135,.14,'sine',.09]],
 dano:[[150,55,.16,'sawtooth',.075]],explosao:[[110,35,.18,'triangle',.08]],
 boss:[[110,28,.48,'sawtooth',.08],[70,26,.55,'triangle',.12]],
 coleta:[[520,780,.08,'sine',.08],[780,1040,.10,'sine',.08,.08]],
 vida:[[440,660,.10,'triangle',.09],[660,880,.10,'triangle',.09,.10],[880,1320,.15,'sine',.09,.20]],
 aviso:[[330,330,.12,'square',.045],[330,330,.12,'square',.045,.45],[550,550,.15,'square',.05,.95]],
 especial:[[1000,90,.65,'sawtooth',.065]],
 fase:[[392,392,.17,'triangle',.08],[523,523,.17,'triangle',.08,.17],[659,659,.17,'triangle',.08,.34],[784,784,.35,'triangle',.09,.51]],
 gameover:[[330,220,.30,'triangle',.09],[220,110,.40,'triangle',.09,.30]],
 vitoria:[[523,659,.20,'triangle',.09],[659,784,.20,'triangle',.09,.20],[784,1046,.45,'triangle',.09,.40]]
};
export class Sons {
 constructor(){this.ctx=null;this.ativo=true;this.ultimo={};}
 iniciar(){
   if(!this.ativo)return;
   try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;this.ctx??=new Audio();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch{}
 }
 alternar(){this.ativo=!this.ativo;if(this.ativo)this.iniciar();else if(this.ctx)this.ctx.suspend().catch(()=>{});return this.ativo;}
 tocar(nome){
   const c=this.ctx;if(!this.ativo||!c||c.state!=='running'||!EFEITOS[nome])return;
   const agora=c.currentTime;if(agora-(this.ultimo[nome]??-100)<.055)return;this.ultimo[nome]=agora;
   try{for(const [inicio,fim,dur,tipo,volume,atraso=0] of EFEITOS[nome]){
      const o=c.createOscillator(),g=c.createGain(),t=agora+atraso;o.type=tipo;
      o.frequency.setValueAtTime(inicio,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,fim),t+dur);
      g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02);o.onended=()=>{o.disconnect();g.disconnect();};
   }}catch{}
 }
}

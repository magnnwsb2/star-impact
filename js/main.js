import { Jogo, FASES } from './Jogo.js';
import { Cenario } from './Cenario.js';
const $=id=>document.getElementById(id);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const jogo=new Jogo(canvas.width,canvas.height);
const cenario=new Cenario(canvas.width,canvas.height);
const teclas=new Set();
try{jogo.recorde=Math.max(0,Number(localStorage.getItem('star-impact-recorde'))||0);}catch{}
const recordeInicial=jogo.recorde;let recordeSalvo=recordeInicial,ultimo=performance.now(),estadoAnterior='';
const teclasValidas=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','KeyX','Digit1','Digit2','KeyP','Escape'];
window.addEventListener('keydown',e=>{
  if(!teclasValidas.includes(e.code))return;
  e.preventDefault();
  if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){jogo.alternarPausa();return;}
  if(e.code==='Digit1'||e.code==='Digit2'){jogo.nave.selecionarArma(e.code==='Digit1'?'laser':'missil');return;}
  teclas.add(e.code);
});
window.addEventListener('keyup',e=>teclas.delete(e.code));
window.addEventListener('blur',()=>{teclas.clear();if(jogo.estado==='jogando')jogo.alternarPausa();});
document.querySelectorAll('[data-tecla]').forEach(b=>{
  const k=b.dataset.tecla;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);teclas.add(k);});
  for(const evento of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evento,()=>teclas.delete(k));
});
$('arma').onchange=e=>jogo.nave.selecionarArma(e.target.value);
$('acao').onclick=()=>{teclas.clear();if(jogo.estado==='pausa')jogo.alternarPausa();else jogo.iniciar();};
$('pausa').onclick=()=>{teclas.clear();jogo.alternarPausa();};
function atualizarInterface(){
  $('arma').value=jogo.nave.armaEspecial;$('municao').textContent=jogo.nave.municaoEspecial;
  $('vida').value=jogo.nave.vida;$('hp').textContent=jogo.nave.vida;
  $('fase').textContent=jogo.fase+'/3';$('pontos').textContent=jogo.pontos;$('recorde').textContent=jogo.recorde;
  $('status').textContent=FASES[jogo.fase-1]+(jogo.chefe?' • CHEFE':'')+(jogo.nave.escudo>0?' • ESCUDO':'')+(jogo.nave.tiroTriplo>0?' • TIRO TRIPLO':'');
  if(jogo.recorde>recordeSalvo){recordeSalvo=jogo.recorde;try{localStorage.setItem('star-impact-recorde',String(recordeSalvo));}catch{}}
  if(estadoAnterior===jogo.estado)return;
  estadoAnterior=jogo.estado;
  $('overlay').hidden=jogo.estado==='jogando';
  $('pausa').disabled=!['jogando','pausa'].includes(jogo.estado);
  $('pausa').textContent=jogo.estado==='pausa'?'CONTINUAR':'PAUSAR';
  if(jogo.estado==='menu'){$('titulo').textContent='STAR IMPACT';$('acao').textContent='JOGAR';}
  if(jogo.estado==='pausa'){$('titulo').textContent='PAUSADO';$('mensagem').textContent='Sua missão está aguardando.';$('acao').textContent='CONTINUAR';}
  if(jogo.estado==='gameover'||jogo.estado==='vitoria'){
    $('titulo').textContent=jogo.estado==='vitoria'?'VITÓRIA!':'GAME OVER';
    $('mensagem').textContent='Pontuação: '+jogo.pontos+' • Recorde: '+jogo.recorde;
    $('acao').textContent='JOGAR NOVAMENTE';
  }
}
function quadro(agora){
  const dt=Math.min((agora-ultimo)/1000,.05);ultimo=agora;
  jogo.atualizar(dt,teclas);
  cenario.desenhar(ctx,jogo);
  for(const e of [...jogo.poderes,...jogo.inimigos,...jogo.projeteis])e.desenhar(ctx);
  jogo.nave.desenhar(ctx);
  for(const p of jogo.particulas){ctx.globalAlpha=Math.min(1,p.vida*2);ctx.fillStyle=p.cor;ctx.fillRect(p.x,p.y,3,3);}ctx.globalAlpha=1;
  if(jogo.chefe&&jogo.chefe.ativa){ctx.fillStyle='#30192f';ctx.fillRect(280,12,340,8);ctx.fillStyle='#d98cff';ctx.fillRect(280,12,340*jogo.chefe.vida/jogo.chefe.vidaMaxima,8);}
  atualizarInterface();requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

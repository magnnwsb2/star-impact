import { Jogo, FASES, ONDAS } from './Jogo.js?v=5.1.0';
import { Cenario } from './Cenario.js?v=4.8.0';
import { Ranking } from './Ranking.js?v=4.3.0';
import { desenharFogos, desenharGradeLaser } from './EfeitosFase.js?v=4.7.0';
import { desenharDerrotaChefe } from './DerrotasChefes.js?v=5.1.0';
import { Sons } from './Sons.js?v=4.8.0';
import { ARMAS } from './Armas.js?v=5.1.0';
const $=id=>document.getElementById(id);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const jogo=new Jogo(canvas.width,canvas.height);
const cenario=new Cenario(canvas.width,canvas.height);
const teclas=new Set();
const sons=new Sons();jogo.aoSom=nome=>sons.tocar(nome);
$('som').onclick=()=>{const ativo=sons.alternar();$('som').textContent=ativo?'SOM: ON':'SOM: OFF';$('som').setAttribute('aria-pressed',String(ativo));};
try{jogo.recorde=Math.max(0,Number(localStorage.getItem('star-impact-recorde'))||0);}catch{}
let ranking=[];try{ranking=Ranking.carregar(localStorage);}catch{}
jogo.recorde=Math.max(jogo.recorde,...ranking.map(x=>x.pontos),0);
const recordeInicial=jogo.recorde;let recordeSalvo=recordeInicial,ultimo=performance.now(),estadoAnterior='';
const teclasValidas=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','KeyP','Escape'];
window.addEventListener('keydown',e=>{
  if(!$('top-scores').hidden){if(e.code==='Escape')$('top-scores').hidden=true;return;}
  if(!teclasValidas.includes(e.code))return;
  e.preventDefault();
  if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){jogo.alternarPausa();return;}
  teclas.add(e.code);
});
window.addEventListener('keyup',e=>teclas.delete(e.code));
window.addEventListener('blur',()=>{teclas.clear();if(['jogando','intro_fase','saida_fase'].includes(jogo.estado))jogo.alternarPausa();});
document.querySelectorAll('[data-tecla]').forEach(b=>{
  const k=b.dataset.tecla;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);teclas.add(k);});
  for(const evento of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evento,()=>teclas.delete(k));
});
$('ranking').onclick=()=>{teclas.clear();if(['jogando','intro_fase','saida_fase'].includes(jogo.estado))jogo.alternarPausa();renderRanking();$('top-scores').hidden=false;};
$('fechar-ranking').onclick=()=>{$('top-scores').hidden=true;};
function renderRanking(){
  const lista=$('lista-ranking');lista.replaceChildren();
  ranking.forEach(r=>{const li=document.createElement('li');li.textContent=r.pontos+' pontos • '+r.fases+' fases • '+r.resultado;lista.appendChild(li);});
  if(!ranking.length){const li=document.createElement('li');li.textContent='Nenhuma partida concluída.';lista.appendChild(li);}
}
$('acao').onclick=()=>{sons.iniciar();teclas.clear();if(jogo.estado==='pausa')jogo.alternarPausa();else jogo.iniciar();};
$('pausa').onclick=()=>{teclas.clear();jogo.alternarPausa();};
function atualizarInterface(){
  const arma=ARMAS[jogo.nave.armaPrincipal];$('arma').textContent=arma.nome;$('arma').style.color=arma.cor;
  $('tempo-arma').textContent=jogo.nave.tempoArma>0?Math.ceil(jogo.nave.tempoArma)+'s':'∞';
  $('vida').max=jogo.nave.vidaMaxima;$('vida').value=jogo.nave.vida;$('hp').textContent=jogo.nave.vida;
  const coracoes=$('coracoes');const marca=Array.from({length:jogo.nave.vidaMaxima/20},(_,i)=>Math.max(0,Math.min(1,(jogo.nave.vida-i*20)/20)));
  const assinatura=marca.join(',');if(coracoes.dataset.vida!==assinatura){coracoes.dataset.vida=assinatura;coracoes.replaceChildren();for(const v of marca){const s=document.createElement('span');s.className='coracao';s.style.setProperty('--preenchimento',v*100+'%');s.textContent='♥';coracoes.appendChild(s);}}
  $('fase').textContent=jogo.fase===9?'BÔNUS':jogo.fase+'/8';$('pontos').textContent=jogo.pontos;$('recorde').textContent=jogo.recorde;
  $('status').textContent=FASES[jogo.fase-1]+(jogo.chefe?' • '+jogo.chefe.nome:jogo.inimigos.some(e=>e.miniBoss&&e.ativa)?' • MINI BOSS DOURADO':'')+(!jogo.chefe&&jogo.fase<=8?' • ONDA '+jogo.inimigosDaOnda+'/'+ONDAS[jogo.fase-1].quantidade:'')+(jogo.nave.escudo>0?' • ESCUDO':'')+(jogo.estado==='saida_fase'?' • FASE COMPLETADA!':jogo.chefe?.especial==='aviso'?' • ATENÇÃO: LASER!':jogo.chefe?.especial==='laser'?' • ATAQUE ESPECIAL':jogo.chefe?.ativa?' • ARMA NÍVEL '+jogo.chefe.nivelAtaque+' • HP '+Math.ceil(jogo.chefe.vida)+'/'+jogo.chefe.vidaMaxima:'');
  if(jogo.recorde>recordeSalvo){recordeSalvo=jogo.recorde;try{localStorage.setItem('star-impact-recorde',String(recordeSalvo));}catch{}}
  if(estadoAnterior===jogo.estado)return;
  estadoAnterior=jogo.estado;
  $('overlay').hidden=['jogando','intro_fase','saida_fase'].includes(jogo.estado);
  $('pausa').disabled=!['jogando','pausa','intro_fase','saida_fase'].includes(jogo.estado);
  $('pausa').textContent=jogo.estado==='pausa'?'CONTINUAR':'PAUSAR';
  if(jogo.estado==='menu'){$('titulo').textContent='STAR IMPACT';$('acao').textContent='JOGAR';}
  if(jogo.estado==='pausa'){$('titulo').textContent='PAUSADO';$('mensagem').textContent='Sua missão está aguardando.';$('acao').textContent='CONTINUAR';}
  if(jogo.estado==='gameover'||jogo.estado==='vitoria'){
    sons.tocar(jogo.estado);ranking=Ranking.adicionar(ranking,jogo.pontos,jogo.fasesSuperadas,jogo.estado==='vitoria'?'Vitória':'Game Over');
    try{Ranking.salvar(localStorage,ranking);}catch{}
    $('titulo').textContent=jogo.estado==='vitoria'?'VITÓRIA!':'GAME OVER';
    $('mensagem').textContent='Pontuação: '+jogo.pontos+' • Recorde: '+jogo.recorde+' • Inimigos: '+jogo.inimigosDerrotados+' • Itens: '+jogo.itensColetados+' • Fases: '+jogo.fasesSuperadas;
    $('acao').textContent='JOGAR NOVAMENTE';
  }
}
function quadro(agora){
  const dt=Math.min((agora-ultimo)/1000,.05);ultimo=agora;
  jogo.atualizar(dt,teclas);
  if(jogo.estado==='intro_fase'){
    ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#f5f7ff';ctx.font='bold 48px monospace';
    ctx.fillText(jogo.fase===9?'FASE BÔNUS':'FASE '+jogo.fase,canvas.width/2,canvas.height/2-20);
    ctx.fillStyle='#65dfff';ctx.font='20px monospace';
    ctx.fillText(FASES[jogo.fase-1],canvas.width/2,canvas.height/2+32);
    ctx.textAlign='start';ctx.textBaseline='alphabetic';
  }else{
    cenario.desenhar(ctx,jogo);
    if(jogo.estado==='saida_fase'||(jogo.estado==='pausa'&&jogo.estadoAnterior==='saida_fase'))desenharFogos(ctx,canvas.width,canvas.height,jogo.tempoSaida);
    if(jogo.chefe?.especial)desenharGradeLaser(ctx,canvas.width,canvas.height,jogo.chefe.especial,jogo.chefe.gradeEspecial??undefined,jogo.chefe.tempoEspecial);
    for(const e of [...jogo.poderes,...jogo.inimigos,...jogo.projeteis])e.desenhar(ctx);
    if(jogo.estado==='saida_fase'||(jogo.estado==='pausa'&&jogo.estadoAnterior==='saida_fase'))desenharDerrotaChefe(ctx,jogo.chefe,jogo.tempoSaida,canvas.width,canvas.height);
    jogo.nave.desenhar(ctx,jogo.tempo,jogo.estado==='saida_fase');
    for(const p of jogo.particulas){ctx.globalAlpha=Math.min(1,p.vida*2);ctx.fillStyle=p.cor;ctx.fillRect(p.x,p.y,3,3);}ctx.globalAlpha=1;
    if(jogo.chefe&&jogo.chefe.ativa){ctx.fillStyle='#30192f';ctx.fillRect(280,12,340,8);ctx.fillStyle=['','#d98cff','#ffb65e','#ff72c6'][jogo.chefe.nivelAtaque];ctx.fillRect(280,12,340*jogo.chefe.vida/jogo.chefe.vidaMaxima,8);for(const lim of [.1,.5,.75]){ctx.fillStyle='#ffffff';ctx.fillRect(280+340*lim,12,1,8);}}
  }
  atualizarInterface();requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

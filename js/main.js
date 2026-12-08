import { Jogo, FASES, ONDAS } from './Jogo.js?v=5.1.0&ui=2';
import { Cenario } from './Cenario.js?v=4.8.0';
import { Ranking } from './Ranking.js?v=4.3.0';
import { desenharFogos, desenharGradeLaser } from './EfeitosFase.js?v=4.7.0';
import { desenharDerrotaChefe } from './DerrotasChefes.js?v=5.1.0&ui=6';
import { Sons } from './Sons.js?v=4.8.0&ui=3';
import { Musicas } from './Musicas.js?ui=3';
import { ARMAS } from './Armas.js?v=5.1.0';
import { Entrada, direcoesJoystick, pontoMouse, pontoToque, ToqueRelativo, proximaSensibilidade, SENSIBILIDADES_TOQUE } from './Controles.js?ui=5';
import { estadoOrientacao, solicitarPaisagem } from './Orientacao.js?ui=4';
const $=id=>document.getElementById(id);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const jogo=new Jogo(canvas.width,canvas.height);
const cenario=new Cenario(canvas.width,canvas.height);
const entrada=new Entrada();
const sons=new Sons(),musicas=new Musicas();jogo.aoSom=nome=>sons.tocar(nome);
// A primeira interação libera o áudio nos navegadores com bloqueio de autoplay.
document.addEventListener('click',()=>sons.iniciar(),true);
document.addEventListener('pointerup',()=>sons.iniciar(),true);
$('musica').onclick=()=>{sons.iniciar();const ativo=musicas.alternar();$('musica').textContent=ativo?'MÚSICA: ON':'MÚSICA: OFF';$('musica').setAttribute('aria-pressed',String(ativo));};
$('som').onclick=()=>{const ativo=sons.alternar();$('som').textContent=ativo?'EFEITOS: ON':'EFEITOS: OFF';$('som').setAttribute('aria-pressed',String(ativo));};
try{jogo.recorde=Math.max(0,Number(localStorage.getItem('star-impact-recorde'))||0);}catch{}
let ranking=[];try{ranking=Ranking.carregar(localStorage);}catch{}
jogo.recorde=Math.max(jogo.recorde,...ranking.map(x=>x.pontos),0);
const recordeInicial=jogo.recorde;let recordeSalvo=recordeInicial,ultimo=performance.now(),estadoAnterior='';
const teclasValidas=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','KeyP','Escape'];
const app=$('jogo-app'),joystick=$('joystick'),manopla=$('joystick-manopla'),tiroTouch=$('tiro-touch'),botaoTela=$('tela-cheia');
let dedoJoystick=null,ampliado=false,trocandoTela=false,mouseCapturado=null,dedoDireto=null,modoToque='relativo';
const gestoRelativo=new ToqueRelativo(),botaoModo=$('modo-toque'),botaoSens=$('sensibilidade-toque');
let sensibilidade=1.5;
try{const s=Number(localStorage.getItem('star-impact-sensibilidade'));if(SENSIBILIDADES_TOQUE.includes(s))sensibilidade=s;}catch{}
function atualizarSensibilidade(){botaoSens.textContent='SENS.: '+sensibilidade.toFixed(1).replace('.',',')+'x';}
atualizarSensibilidade();
botaoSens.onclick=()=>{limparControles();sensibilidade=proximaSensibilidade(sensibilidade);atualizarSensibilidade();try{localStorage.setItem('star-impact-sensibilidade',String(sensibilidade));}catch{}};
botaoModo.onclick=()=>{limparControles();const modos=['relativo','direto','joystick'];modoToque=modos[(modos.indexOf(modoToque)+1)%modos.length];app.dataset.toque=modoToque;botaoModo.textContent='TOQUE: '+modoToque.toUpperCase();};
const autoTiro=$('auto-tiro');
autoTiro.onclick=()=>{limparControles();entrada.automatico=!entrada.automatico;app.dataset.auto=String(entrada.automatico);autoTiro.textContent=entrada.automatico?'AUTO: ON':'AUTO: OFF';autoTiro.setAttribute('aria-pressed',String(entrada.automatico));};
const dedosTiro=new Set();
const midiaMovel=window.matchMedia('(pointer: coarse) and (hover: none)');
const midiaRetrato=window.matchMedia('(orientation: portrait)');
let bloqueado=false,solicitandoPaisagem=false,tentativaInicial=false;
function atualizarOrientacao(){
 const e=estadoOrientacao(midiaMovel.matches,midiaRetrato.matches);
 const mudou=e.bloqueado!==bloqueado;
 bloqueado=e.bloqueado;
 app.dataset.bloqueado=String(bloqueado);app.classList.toggle('mobile-paisagem',e.paisagem);
 document.body.classList.toggle('orientacao-bloqueada',bloqueado);document.body.classList.toggle('mobile-paisagem',e.paisagem);
 $('orientacao').hidden=!bloqueado;
 if(mudou){limparControles();if(bloqueado){pausarAoSair();$('top-scores').hidden=true;}}
 return bloqueado;
}
async function tentarPaisagem(){
 if(!midiaMovel.matches||solicitandoPaisagem)return;
 solicitandoPaisagem=true;
 try{const r=await solicitarPaisagem({app,documento:document,orientacao:window.screen?.orientation});if(!r.fullscreen&&!bloqueado)ampliado=true;}
 finally{solicitandoPaisagem=false;atualizarOrientacao();atualizarTela();}
}
$('ativar-paisagem').onclick=()=>{tentativaInicial=true;sons.iniciar();tentarPaisagem().catch(()=>{});};

function moverManopla(x=0,y=0){manopla.style.setProperty('--dx',x+'px');manopla.style.setProperty('--dy',y+'px');}
function limparControles(){
 const j=dedoJoystick,t=[...dedosTiro],m=mouseCapturado,d=dedoDireto;dedoJoystick=null;mouseCapturado=null;dedoDireto=null;gestoRelativo.limpar();dedosTiro.clear();entrada.limpar();moverManopla();tiroTouch.dataset.pressionado='false';
 if(m!==null&&canvas.hasPointerCapture?.(m))canvas.releasePointerCapture(m);
 if(d!==null&&canvas.hasPointerCapture?.(d))canvas.releasePointerCapture(d);
 if(j!==null&&joystick.hasPointerCapture?.(j))joystick.releasePointerCapture(j);
 for(const id of t)if(tiroTouch.hasPointerCapture?.(id))tiroTouch.releasePointerCapture(id);
}
function pausarAoSair(){limparControles();musicas.interromper();if(['jogando','intro_fase','saida_fase'].includes(jogo.estado))jogo.alternarPausa();}
function telaNativa(){return document.fullscreenElement===app;}
function atualizarTela(){
 const ativa=telaNativa()||ampliado;
 app.classList.toggle('tela-cheia',ampliado);
 document.body.classList.toggle('interface-ampliada',ativa);
 botaoTela.textContent=ativa?'⛶ SAIR DA TELA CHEIA':'⛶ TELA CHEIA';
 botaoTela.setAttribute('aria-pressed',String(ativa));
}
async function alternarTela(){
 if(trocandoTela)return;trocandoTela=true;
 limparControles();
 try{
  if(telaNativa()){try{window.screen?.orientation?.unlock?.();}catch{}await document.exitFullscreen();}
  else if(ampliado){ampliado=false;}
  else if(typeof app.requestFullscreen==='function'){
   try{await app.requestFullscreen();if(midiaMovel.matches){try{await window.screen?.orientation?.lock?.('landscape');}catch{}}}catch{ampliado=true;}
  }else{ampliado=true;}
 }finally{trocandoTela=false;atualizarTela();}
}
botaoTela.onclick=()=>{alternarTela().catch(()=>atualizarTela());};
document.addEventListener('fullscreenchange',()=>{if(telaNativa())ampliado=false;limparControles();atualizarOrientacao();atualizarTela();});
for(const m of [midiaMovel,midiaRetrato]){if(m.addEventListener)m.addEventListener('change',atualizarOrientacao);else m.addListener?.(atualizarOrientacao);}
window.addEventListener('resize',()=>{limparControles();atualizarOrientacao();});
window.addEventListener('keydown',e=>{
 if(bloqueado)return;
 if(!$('top-scores').hidden){if(e.code==='Escape')$('top-scores').hidden=true;return;}
 if(e.code==='KeyF'&&!e.repeat){e.preventDefault();alternarTela().catch(()=>atualizarTela());return;}
 if(e.code==='Escape'&&telaNativa())return;
 if(e.code==='Escape'&&ampliado){e.preventDefault();alternarTela().catch(()=>atualizarTela());return;}
 if(!teclasValidas.includes(e.code))return;
 e.preventDefault();
 if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){limparControles();jogo.alternarPausa();return;}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code))entrada.moverMouse(null);
 entrada.pressionar(e.code);
});
window.addEventListener('keyup',e=>entrada.soltar(e.code));
window.addEventListener('blur',pausarAoSair);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausarAoSair();});
function atualizarJoystick(e){
 const r=joystick.getBoundingClientRect(),raio=Math.min(r.width,r.height)*.32;
 const d=direcoesJoystick(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,raio);
 moverManopla(d.x,d.y);entrada.definirToque(e.pointerId,d.teclas);
}
joystick.addEventListener('pointerdown',e=>{
 if(modoToque!=='joystick'||jogo.estado!=='jogando'||dedoJoystick!==null||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();entrada.moverMouse(null);dedoJoystick=e.pointerId;joystick.setPointerCapture(e.pointerId);atualizarJoystick(e);
});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===dedoJoystick){e.preventDefault();atualizarJoystick(e);}});
for(const evento of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(evento,e=>{
 if(e.pointerId!==dedoJoystick)return;dedoJoystick=null;entrada.soltarToque(e.pointerId);moverManopla();
});
tiroTouch.addEventListener('pointerdown',e=>{
 if(jogo.estado!=='jogando'||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();dedosTiro.add(e.pointerId);tiroTouch.setPointerCapture(e.pointerId);entrada.definirToque(e.pointerId,['Space']);tiroTouch.dataset.pressionado='true';
});
for(const evento of ['pointerup','pointercancel','lostpointercapture'])tiroTouch.addEventListener(evento,e=>{
 if(!dedosTiro.delete(e.pointerId))return;entrada.soltarToque(e.pointerId);tiroTouch.dataset.pressionado=String(dedosTiro.size>0);
});
// Toque relativo ou direto: um dedo para pilotar; disparo independente.
function alvoDoToque(e,limitar=false){return pontoToque(e.clientX,e.clientY,canvas.getBoundingClientRect(),canvas.width,canvas.height,limitar);}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||modoToque==='joystick'||bloqueado||jogo.estado!=='jogando'||dedoDireto!==null)return;
 const r=canvas.getBoundingClientRect();
 if(!pontoMouse(e.clientX,e.clientY,r,canvas.width,canvas.height))return;
 e.preventDefault();entrada.limparMouse();dedoDireto=e.pointerId;canvas.setPointerCapture(e.pointerId);
 if(modoToque==='relativo'){gestoRelativo.iniciar(e.clientX,e.clientY);entrada.moverToque(null);}
 else entrada.moverToque(alvoDoToque(e));
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerId!==dedoDireto||jogo.estado!=='jogando')return;
 e.preventDefault();
 if(modoToque==='relativo'){
  const r=canvas.getBoundingClientRect(),escala=Math.min(r.width/canvas.width,r.height/canvas.height);
  entrada.moverToque(gestoRelativo.mover(e.clientX,e.clientY,escala,sensibilidade,jogo.nave,canvas.width,canvas.height));
 }else entrada.moverToque(alvoDoToque(e,true));
});
function soltarToqueDireto(e){
 if(e.pointerId!==dedoDireto)return;
 dedoDireto=null;gestoRelativo.limpar();entrada.moverToque(null);
 if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
}
for(const evento of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evento,soltarToqueDireto);
// Mouse: seguir o cursor apenas dentro do campo, com botão esquerdo para disparar.
function alvoDoMouse(e,limitar=false){return pontoMouse(e.clientX,e.clientY,canvas.getBoundingClientRect(),canvas.width,canvas.height,limitar);}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||jogo.estado!=='jogando')return;
 if(mouseCapturado===e.pointerId&&!(e.buttons&1)){soltarMouse(e);return;}
 entrada.moverMouse(alvoDoMouse(e,mouseCapturado===e.pointerId));
});
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||jogo.estado!=='jogando')return;
 const alvo=alvoDoMouse(e);if(!alvo)return;
 e.preventDefault();mouseCapturado=e.pointerId;canvas.setPointerCapture(e.pointerId);entrada.moverMouse(alvo);entrada.iniciarDisparoMouse();
});
function soltarMouse(e){
 if(e.pointerId!==mouseCapturado)return;
 mouseCapturado=null;entrada.pararDisparoMouse();entrada.moverMouse(e.type==='pointercancel'?null:alvoDoMouse(e));
 if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
}
canvas.addEventListener('pointerup',soltarMouse);
canvas.addEventListener('pointercancel',e=>{if(e.pointerId===mouseCapturado){soltarMouse(e);entrada.limparMouse();}});
canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===mouseCapturado){mouseCapturado=null;entrada.limparMouse();}});
canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&mouseCapturado===null)entrada.moverMouse(null);});
for(const el of [joystick,tiroTouch,canvas])el.addEventListener('contextmenu',e=>e.preventDefault());
atualizarOrientacao();atualizarTela();
$('ranking').onclick=()=>{limparControles();if(['jogando','intro_fase','saida_fase'].includes(jogo.estado))jogo.alternarPausa();renderRanking();$('top-scores').hidden=false;};
$('fechar-ranking').onclick=()=>{$('top-scores').hidden=true;};
function renderRanking(){
  const lista=$('lista-ranking');lista.replaceChildren();
  ranking.forEach(r=>{const li=document.createElement('li');li.textContent=r.pontos+' pontos • '+r.fases+' fases • '+r.resultado;lista.appendChild(li);});
  if(!ranking.length){const li=document.createElement('li');li.textContent='Nenhuma partida concluída.';lista.appendChild(li);}
}
$('acao').onclick=()=>{if(atualizarOrientacao())return;sons.iniciar();limparControles();if(jogo.estado==='pausa')jogo.alternarPausa();else jogo.iniciar();if(midiaMovel.matches&&!tentativaInicial){tentativaInicial=true;tentarPaisagem().catch(()=>{});}};
$('pausa').onclick=()=>{if(bloqueado)return;limparControles();jogo.alternarPausa();};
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
  $('controles').dataset.ativo=String(jogo.estado==='jogando');
  if(jogo.estado!=='jogando')limparControles();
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
  if(bloqueado){requestAnimationFrame(quadro);return;}
  jogo.atualizar(dt,entrada.teclas(jogo.estado==='jogando'));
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
  atualizarInterface();musicas.atualizar(jogo,sons.ctx,!document.hidden);requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

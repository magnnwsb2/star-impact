import test from 'node:test';
import assert from 'node:assert/strict';
import { Entrada, direcoesJoystick, pontoMouse, pontoToque } from '../js/Controles.js?ui=3';
test('joystick neutro tem zona morta e mantém manopla limitada',()=>{
 const a=direcoesJoystick(2,2,30);assert.equal(a.teclas.length,0);
 const b=direcoesJoystick(100,0,30);assert.equal(b.x,30);assert.equal(b.y,0);assert.equal(b.teclas[0],'ArrowRight');
});
test('joystick responde a quatro direções e diagonais',()=>{
 for(const [x,y,esperado] of [[-40,0,'ArrowLeft'],[40,0,'ArrowRight'],[0,-40,'ArrowUp'],[0,40,'ArrowDown']]){
  assert.equal(direcoesJoystick(x,y,30).teclas.join(','),esperado);
 }
 assert.equal(direcoesJoystick(-40,-40,30).teclas.join(','),'ArrowLeft,ArrowUp');
 assert.equal(direcoesJoystick(40,40,30).teclas.join(','),'ArrowRight,ArrowDown');
});
test('movimento e disparo simultâneos por dedos diferentes',()=>{
 const e=new Entrada();e.definirToque(1,['ArrowLeft','ArrowDown']);e.definirToque(2,['Space']);
 assert.ok(e.teclas().has('Space')&&e.teclas().has('ArrowLeft')&&e.teclas().has('ArrowDown'));
 e.soltarToque(1);assert.equal([...e.teclas()].join(','),'Space');
 e.soltarToque(2);assert.equal(e.teclas().size,0);
});
test('teclado e toque independentes; soltar um não cancela outro',()=>{
 const e=new Entrada();e.pressionar('Space');e.definirToque(8,['Space']);e.soltarToque(8);assert.ok(e.teclas().has('Space'));
 e.definirToque(9,['ArrowUp']);e.soltar('Space');assert.equal([...e.teclas()].join(','),'ArrowUp');
});
test('cancelamento, pausa e perda de foco limpam todas as fontes',()=>{
 const e=new Entrada();e.pressionar('KeyW');e.definirToque(1,['ArrowDown']);e.definirToque(2,['Space']);e.limpar();
 assert.equal(e.teclas().size,0);e.soltarToque(2);assert.equal(e.teclas().size,0);
});
test('múltiplos dedos no disparo são independentes',()=>{
 const e=new Entrada();e.definirToque(3,['Space']);e.definirToque(4,['Space']);e.soltarToque(3);assert.ok(e.teclas().has('Space'));e.soltarToque(4);assert.equal(e.teclas().size,0);
});

test('tiro automático opt-in continua configurado mas não dispara fora da partida',()=>{
 const e=new Entrada();assert.ok(!e.teclas().has('Space'));e.automatico=true;assert.ok(e.teclas().has('Space'));assert.ok(!e.teclas(false).has('Space'));e.limpar();assert.ok(e.teclas().has('Space'));e.automatico=false;assert.ok(!e.teclas().has('Space'));
});
test('clique curto produz pulso e botão pressionado mantém disparo',()=>{
 const e=new Entrada();e.iniciarDisparoMouse();e.pararDisparoMouse();assert.ok(e.teclas().has('Space'));assert.ok(!e.teclas().has('Space'));e.iniciarDisparoMouse();assert.ok(e.teclas().has('Space'));assert.ok(e.teclas().has('Space'));e.limpar();assert.ok(!e.teclas().has('Space'));
});
test('mouse não substitui movimento do teclado ou joystick',()=>{
 const e=new Entrada();e.moverMouse({x:100,y:90});assert.equal(e.teclas().alvoMouse.x,100);e.pressionar('KeyW');assert.equal(e.teclas().alvoMouse,undefined);e.soltar('KeyW');e.definirToque(1,['ArrowRight']);assert.equal(e.teclas().alvoMouse,undefined);e.limpar();assert.equal(e.teclas().alvoMouse,undefined);
});
test('coordenadas de mouse corretas com barras e escala de tela cheia',()=>{
 const r={left:10,top:20,width:1200,height:800};const p=pontoMouse(610,420,r,900,450);assert.equal(p.x,450);assert.equal(p.y,225);assert.equal(pontoMouse(610,30,r,900,450),null);assert.equal(pontoMouse(610,30,r,900,450,true).y,0);
 const s={left:50,top:10,width:1200,height:450};assert.equal(pontoMouse(200,235,s,900,450).x,0);assert.equal(pontoMouse(100,235,s,900,450),null);
});

test('toque direto tem prioridade e termina ao retirar o dedo',()=>{
 const e=new Entrada();e.moverMouse({x:1,y:2});e.moverToque({x:50,y:60});assert.equal(e.teclas().alvoMouse.x,50);
 e.limparMouse();e.automatico=true;assert.ok(e.teclas().has('Space'));assert.equal(e.teclas().alvoMouse.y,60);
 e.moverToque(null);assert.equal(e.teclas().alvoMouse,undefined);assert.ok(e.teclas().has('Space'));
 e.moverToque({x:10,y:20});e.limpar();assert.equal(e.teclas().alvoMouse,undefined);
});
test('toque direto desloca a nave acima do dedo e respeita barras e limites',()=>{
 const r={left:0,top:0,width:900,height:450};
 assert.equal(pontoToque(100,100,r,900,450).y,76);assert.equal(pontoToque(100,10,r,900,450).y,0);
 assert.equal(pontoToque(-5,100,r,900,450),null);assert.equal(pontoToque(-5,100,r,900,450,true).x,0);
});

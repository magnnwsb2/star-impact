import test from 'node:test';
import assert from 'node:assert/strict';
import { Entrada, direcoesJoystick } from '../js/Controles.js?ui=1';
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

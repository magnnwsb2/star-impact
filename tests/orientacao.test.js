import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoOrientacao, solicitarPaisagem } from '../js/Orientacao.js?ui=4';
test('retrato bloqueado somente em dispositivo móvel; paisagem ocupa a tela',()=>{
 assert.equal(estadoOrientacao(true,true).bloqueado,true);
 assert.equal(estadoOrientacao(true,false).paisagem,true);
 assert.equal(estadoOrientacao(false,true).bloqueado,false);
 assert.equal(estadoOrientacao(false,false).paisagem,false);
});
test('solicita fullscreen e bloqueia orientação nos navegadores compatíveis',async()=>{
 const d={fullscreenElement:null};let modo='';const app={requestFullscreen:async()=>{d.fullscreenElement=app;}};
 const r=await solicitarPaisagem({app,documento:d,orientacao:{lock:async m=>{modo=m;}}});
 assert.equal(r.fullscreen,true);assert.equal(r.travado,true);assert.equal(modo,'landscape');
});
test('falha ou ausência das APIs não impede fallback manual',async()=>{
 const d={fullscreenElement:null};
 const r=await solicitarPaisagem({app:{requestFullscreen:async()=>{throw Error('bloqueado');}},documento:d,orientacao:{lock:async()=>{throw Error('indisponível');}}});
 assert.equal(r.fullscreen,false);assert.equal(r.travado,false);
 const s=await solicitarPaisagem({app:{},documento:d,orientacao:undefined});assert.equal(s.fullscreen,false);assert.equal(s.travado,false);
});
test('não solicita fullscreen duas vezes quando já está ativo',async()=>{
 const app={requestFullscreen:async()=>{throw Error('não deve chamar');}};
 const r=await solicitarPaisagem({app,documento:{fullscreenElement:app},orientacao:{lock:async()=>{}}});
 assert.equal(r.fullscreen,true);assert.equal(r.travado,true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMAS, temaDoJogo, Musicas } from '../js/Musicas.js?ui=3';
import { Sons } from '../js/Sons.js?v=4.8.0&ui=3';
test('21 composições originais distintas, notas MIDI e andamentos válidos',()=>{
 assert.equal(Object.keys(TEMAS).length,21);assert.equal(new Set(Object.values(TEMAS).map(t=>t.melodia.join(','))).size,21);
 for(const t of Object.values(TEMAS)){assert.ok(t.bpm>=80&&t.bpm<=180);assert.ok(t.melodia.length>=16);assert.ok(t.melodia.every(n=>Number.isInteger(n)&&n>=-1&&n<=127));assert.ok(t.raizes.every(n=>n>=24&&n<=84));}
 for(let i=1;i<=9;i++)assert.ok(TEMAS['fase'+i]);for(let i=1;i<=8;i++)assert.ok(TEMAS['boss'+i]);
});
test('música acompanha fases, bosses, intensidade, pausa e desfechos',()=>{
 const j={estado:'menu',fase:1};assert.equal(temaDoJogo(j).id,'menu');
 j.estado='intro_fase';j.fase=5;assert.equal(temaDoJogo(j).id,'fase5');
 j.estado='jogando';j.chefe={ativa:true,nivelAtaque:2};assert.equal(temaDoJogo(j).id,'boss5');assert.equal(temaDoJogo(j).nivel,2);
 j.chefe.nivelAtaque=3;assert.equal(temaDoJogo(j).nivel,3);j.chefe.especial='aviso';assert.equal(temaDoJogo(j).nivel,4);
 j.estado='pausa';j.estadoAnterior='jogando';assert.equal(temaDoJogo(j).pausado,true);assert.equal(temaDoJogo(j).id,'boss5');
 j.estado='saida_fase';assert.equal(temaDoJogo(j).id,'faseCompleta');j.estado='vitoria';assert.equal(temaDoJogo(j).id,'vitoria');j.estado='gameover';assert.equal(temaDoJogo(j).id,'gameover');
});
function audioSimulado(){
 const c={currentTime:0,state:'running',destination:{},notas:[],paradas:0};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
 c.createGain=()=>({gain:param(),connect(){},disconnect(){}});
 c.createOscillator=()=>({frequency:param(),connect(){},disconnect(){},start(t){c.notas.push(t);},stop(){c.paradas++;}});
 return c;
}
test('agendamento real de notas, pausa, retomada e independência de efeitos',()=>{
 const c=audioSimulado(),m=new Musicas(),j={estado:'jogando',fase:1};m.atualizar(j,c);assert.ok(c.notas.length>0);const p=m.passo;
 j.estado='pausa';j.estadoAnterior='jogando';m.atualizar(j,c);assert.equal(m.vozes.size,0);assert.equal(m.passo,p);
 j.estado='jogando';c.currentTime=1;m.atualizar(j,c);assert.ok(m.passo>p);
 m.alternar();const n=c.notas.length;c.currentTime=2;m.atualizar(j,c);assert.equal(c.notas.length,n);
 m.alternar();m.atualizar(j,c);assert.ok(c.notas.length>n);
 const s=new Sons();s.ctx=c;s.iniciar=()=>{};s.alternar();assert.equal(s.ativo,false);assert.equal(c.state,'running');assert.equal(m.ativo,true);
});
test('tema muda sem acumular vozes; fanfarra toca uma vez',()=>{
 const c=audioSimulado(),m=new Musicas(),j={estado:'jogando',fase:1};m.atualizar(j,c);j.chefe={ativa:true,nivelAtaque:1};m.atualizar(j,c);assert.equal(m.id,'boss1');assert.equal(m.passo,1);
 j.estado='saida_fase';for(let i=0;i<80;i++){c.currentTime=i*.22;m.atualizar(j,c);}
 assert.equal(m.terminou,true);const n=c.notas.length;c.currentTime+=5;m.atualizar(j,c);assert.equal(c.notas.length,n);
 j.estado='intro_fase';j.fase=2;j.chefe=null;m.atualizar(j,c);assert.equal(m.id,'fase2');assert.equal(m.terminou,false);
});
test('áudio bloqueado ou página oculta não agenda notas',()=>{
 const c=audioSimulado(),m=new Musicas(),j={estado:'menu'};c.state='suspended';m.atualizar(j,c);assert.equal(c.notas.length,0);
 c.state='running';m.atualizar(j,c,false);assert.equal(c.notas.length,0);m.atualizar(j,c,true);assert.ok(c.notas.length>0);
});

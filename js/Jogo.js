import { Nave } from './Nave.js?v=5.1.0&ui=2';
import { Inimigo, InimigoEspecial } from './Inimigo.js?v=5.1.0';
import { PowerUp } from './PowerUp.js?v=5.1.0';
import { Colisor } from './Entidade.js?v=4.3.0';
import { terreno } from './Terreno.js?v=4.8.0';
import { gradeLaser } from './EfeitosFase.js?v=4.7.0';
export { FASES } from './Fases.js?v=5.1.0';
// Quantidades programadas de naves comuns; mini boss e reforços são adicionais.
export const ONDAS=[
 {quantidade:16,duracao:30},{quantidade:20,duracao:34},
 {quantidade:24,duracao:38},{quantidade:28,duracao:42},
 {quantidade:32,duracao:46},{quantidade:36,duracao:50},
 {quantidade:40,duracao:54},{quantidade:44,duracao:58}
];
export const VIDAS_POR_FASE=[1,2,2,3,3,4,4,5];
export class Jogo {
  constructor(largura=900,altura=450) {
    this.largura=largura;this.altura=altura;this.recorde=0;this.aoSom=()=>{};
    this.iniciar();this.estado='menu';
  }
  iniciar(){
    this.nave=new Nave(80,this.altura/2-15);
    this.inimigos=[];this.projeteis=[];this.poderes=[];this.particulas=[];
    this.fase=1;this.pontos=0;this.recordeInicial=this.recorde;this.fasesSuperadas=0;this.itensColetados=0;this.inimigosDerrotados=0;this.tempo=0;this.tempoFase=0;this.proximoInimigo=0.7;this.proximoPoder=5;
    this.chefe=null;this.miniBossSpawnado=false;this.estado='intro_fase';this.tempoIntro=2;this.totalInimigos=0;this.inimigosDaOnda=0;this.totalPoderes=0;this.vidasGeradas=0;
  }
  alternarPausa(){
    if(['jogando','intro_fase','saida_fase'].includes(this.estado)){this.estadoAnterior=this.estado;this.estado='pausa';}
    else if(this.estado==='pausa')this.estado=this.estadoAnterior;
  }
  concluirFase(){
    if(this.estado!=='jogando')return;
    this.estado='saida_fase';
    this.inimigos=[];this.projeteis=[];this.poderes=[];
    this.nave.invulneravel=0;
    this.tempoSaida=0;this.aoSom('fase');
  }
  avancarFase(){
    this.fasesSuperadas++;this.pontos+=500;
    if(this.fase===8&&this.pontos<=this.recordeInicial){this.estado='vitoria';this.recorde=Math.max(this.recorde,this.pontos);return;}
    if(this.fase===9){this.estado='vitoria';this.recorde=Math.max(this.recorde,this.pontos);return;}
    this.fase++;this.tempoFase=0;this.vidasGeradas=0;this.inimigosDaOnda=0;this.proximoInimigo=0.7;this.proximoPoder=5;
    this.inimigos=[];this.projeteis=[];this.poderes=[];this.chefe=null;this.miniBossSpawnado=false;
    this.nave.vida+=15;
    this.estado='intro_fase';this.tempoIntro=2;this.particulas=[];
    this.nave.x=80;this.nave.y=this.altura/2-this.nave.altura/2;
  }
  atualizar(dt,teclas=new Set()){
    if(this.estado==='intro_fase'){
      this.tempoIntro=Math.max(0,this.tempoIntro-dt);
      if(this.tempoIntro===0)this.estado='jogando';
      return;
    }
    if(this.estado==='saida_fase'){
      this.tempo+=dt;this.tempoSaida+=dt;
      const centro=(this.altura-this.nave.altura)/2;
      this.nave.y+=Colisor.limitar(centro-this.nave.y,-240*dt,240*dt);
      if(this.tempoSaida>=1.15)this.nave.x+=(280+Math.min(420,(this.tempoSaida-1.15)*250))*dt;
      for(const p of this.particulas){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vida-=dt;}
      this.particulas=this.particulas.filter(p=>p.vida>0);
      if(this.nave.x>this.largura+20&&this.tempoSaida>=3.8)this.avancarFase();
      return;
    }
    if(this.estado!=='jogando')return;
    // Durante o especial, as ondas e o cenário ficam congelados.
    if(this.chefe?.especial){
      this.chefe.gradeEspecial??=gradeLaser(this.largura,this.altura,this.nave);
      this.tempo+=dt;this.nave.atualizar(dt,teclas,this.largura,this.altura);
      const anterior=this.chefe.especial;
      this.chefe.atualizar(dt,this.altura,this.nave,this.largura);
      if(anterior==='aviso'&&this.chefe.especial==='laser')this.aoSom('especial');
      this.verificarTerreno();
      if(this.chefe.especial==='laser'&&!this.chefe.especialAtingiu&&this.chefe.gradeEspecial.some(b=>Colisor.verificar(this.nave,b))){
        if(this.danoNave(30))this.chefe.especialAtingiu=true;
      }
      if(this.nave.vida===0)this.estado='gameover';
      return;
    }
    this.tempo+=dt;this.tempoFase+=dt;
    this.nave.atualizar(dt,teclas,this.largura,this.altura);
    if(teclas.has('Space')){const tiros=this.nave.atirar(this.largura);if(tiros.length){this.projeteis.push(...tiros);this.aoSom(this.nave.armaPrincipal);}}
    if(this.fase===9){
      for(const p of this.projeteis){p.atualizar(dt,[]);if(Colisor.foraDaTela(p,this.largura,this.altura))p.ativa=false;}
      this.verificarTerreno();
      this.projeteis=this.projeteis.filter(p=>p.ativa);
      if(this.nave.vida===0)this.estado='gameover';
      else if(this.tempoFase>=20)this.concluirFase();
      return;
    }
    const onda=ONDAS[this.fase-1];
    const intervalo=(onda.duracao-2-.7)/(onda.quantidade-1);
    while(this.inimigosDaOnda<onda.quantidade&&this.tempoFase>=this.proximoInimigo){
      const tabela=this.fase<=2?['verde','azul','verde','laranja','vermelho','verde']:this.fase<=4?['verde','azul','laranja','vermelho']:['azul','laranja','vermelho','verde','vermelho'];
      const tipo=tabela[this.inimigosDaOnda%tabela.length];
      const y=this.fase===1?28+Math.random()*(this.altura-90):115+Math.random()*Math.max(1,this.altura-270);
      this.inimigos.push(new Inimigo(this.largura-1,y,tipo,this.fase));
      this.totalInimigos++;this.inimigosDaOnda++;
      if(this.inimigosDaOnda%4===0&&this.inimigosDaOnda<onda.quantidade){
        this.inimigos.push(new Inimigo(this.largura-1,Math.max(this.fase===1?12:120,y-82),'verde',this.fase));
        this.totalInimigos++;this.inimigosDaOnda++;
      }
      this.proximoInimigo=.7+this.inimigosDaOnda*intervalo;
    }
    if(this.tempoFase>=onda.duracao/2&&!this.miniBossSpawnado){
      this.miniBossSpawnado=true;
      this.inimigos.push(new Inimigo(this.largura-1,this.altura/2-28,'dourado',this.fase));
    }
    if(this.tempoFase>=onda.duracao && !this.chefe){
      this.chefe=new InimigoEspecial(this.largura-1,0,this.fase);this.chefe.y=(this.altura-this.chefe.altura)/2;
      this.inimigos.push(this.chefe);
    }
    const quantidadeVidas=VIDAS_POR_FASE[this.fase-1];
    while(this.vidasGeradas<quantidadeVidas&&this.tempoFase>=onda.duracao*(this.vidasGeradas+1)/(quantidadeVidas+1)){
      const margem=[2,3,5,7,8].includes(this.fase)?120:15;
      this.poderes.push(new PowerUp(this.largura-27,Colisor.limitar(this.nave.y+45,margem,this.altura-margem-26),'vida'));this.vidasGeradas++;
    }
    if(this.tempoFase>=this.proximoPoder){
      this.proximoPoder+=5;
      const tipo=['rapida','cura','laser','escudo','missil','cura','triplo','cura','plasma','escudo'][this.totalPoderes++%10];
      this.poderes.push(new PowerUp(this.largura-1,Colisor.limitar(this.nave.y,this.fase===1?15:120,this.altura-(this.fase===1?40:145)),tipo));
    }
    const reforcos=[];
    for(const e of this.inimigos){
      if(!e.ativa)continue;
      e.atualizar(dt,this.altura,this.nave,this.largura);
      if(e.vulneravel&&e.x<this.largura-e.largura){this.projeteis.push(...e.atirar(this.nave));reforcos.push(...this.criarReforcos(e,e.liberarReforcos(),reforcos.length));}
      if(e.x+e.largura<0)e.ativa=false;
    }
    const alvos=this.inimigos.filter(e=>e.vulneravel);
    for(const p of this.projeteis){p.atualizar(dt,p.teleguiado?this.nave:alvos);if(Colisor.foraDaTela(p,this.largura,this.altura))p.ativa=false;}
    for(const p of this.poderes){p.atualizar(dt);if(Colisor.foraDaTela(p,this.largura,this.altura))p.ativa=false;}
    this.verificarTerreno();
    this.verificarColisoes();
    if(this.chefe?.especial){if(!this.chefe.gradeEspecial)this.aoSom('aviso');this.chefe.gradeEspecial??=gradeLaser(this.largura,this.altura,this.nave);this.projeteis=[];this.inimigos=this.inimigos.filter(e=>e.ativa);if(this.nave.vida===0)this.estado='gameover';return;}
    this.inimigos=this.inimigos.filter(e=>e.ativa);
    this.inimigos.push(...reforcos.slice(0,Math.max(0,18-this.inimigos.length)));
    this.projeteis=this.projeteis.filter(p=>p.ativa);
    this.poderes=this.poderes.filter(p=>p.ativa);
    for(const p of this.particulas){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vida-=dt;}
    this.particulas=this.particulas.filter(p=>p.vida>0);
    this.recorde=Math.max(this.recorde,this.pontos);
    if(this.nave.vida===0)this.estado='gameover';
    else if(this.chefe&&!this.chefe.ativa)this.concluirFase();
  }
  criarReforcos(origem,tipos,pendentes=0){
    const livres=Math.max(0,18-this.inimigos.filter(e=>e.ativa).length-pendentes);
    const margem=[2,3,5,7,8].includes(this.fase)?120:12;
    return tipos.slice(0,livres).map((tipo,i)=>{
      const e=new Inimigo(origem.x-45,origem.y,tipo,this.fase);
      e.y=Colisor.limitar(origem.y+(i===0?-36:origem.altura+8),margem,this.altura-margem-e.altura);
      e.recarga=1.8;return e;
    });
  }
  explosao(x,y,cor){
    for(let i=0;i<14;i++){
      const a=Math.random()*Math.PI*2, v=30+Math.random()*120;
      this.particulas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vida:.3+Math.random()*.35,cor});
    }
  }
  danoNave(dano){const atingiu=this.nave.receberDano(dano);if(atingiu)this.aoSom('dano');return atingiu;}
  verificarTerreno(){
    const blocos=terreno(this.fase,this.tempoFase,this.largura,this.altura);
    for(const b of blocos){
      if(Colisor.verificar(this.nave,b)){
        this.danoNave(b.fogo?20:10);
        if(!b.fogo)this.nave.y=b.lado==='cima'?b.y+b.altura:b.y-this.nave.altura;
      }
      for(const p of this.projeteis){
        if(p.ativa&&!p.perfurante&&Colisor.verificar(p,b))p.ativa=false;
      }
    }
  }
  areaInimigo(e){const mx=e.hitboxMargemX||0,my=e.hitboxMargemY||0;return {x:e.x+mx,y:e.y+my,largura:e.largura-2*mx,altura:e.altura-2*my};}
  verificarColisoes(){
    const fragmentos=[];
    for(const p of this.projeteis){
      if(!p.ativa)continue;
      if(p.origem==='jogador'){
        for(const e of this.inimigos){
          if(!e.vulneravel||!Colisor.verificar(p,e))continue;
          if(p.perfurante&&p.atingidos.has(e))continue;
          e.receberDano(p.dano);
          if(p.perfurante)p.atingidos.add(e);else p.ativa=false;
          if(!e.ativa){this.pontos+=e.pontos;this.inimigosDerrotados++;this.aoSom(e.chefeFinal?'boss':'explosao');this.explosao(e.x+e.largura/2,e.y+e.altura/2,e.cor);fragmentos.push(...this.criarReforcos(e,e.fragmentar(),fragmentos.length));}
          if(!p.perfurante)break;
        }
      }else if(Colisor.verificar(p,this.nave)){
        this.danoNave(p.dano);p.ativa=false;
      }
    }
    for(const e of this.inimigos){
      if(e.vulneravel&&Colisor.verificar(this.areaInimigo(e),this.nave)){
        this.danoNave(e.dano);
        if(e!==this.chefe&&!e.miniBoss){e.receberDano(e.vida);this.explosao(e.x,e.y,e.cor);if(!e.ativa)fragmentos.push(...this.criarReforcos(e,e.fragmentar(),fragmentos.length));}
      }
    }
    this.inimigos.push(...fragmentos);
    for(const p of this.poderes)if(p.ativa&&Colisor.verificar(p,this.nave)){p.aplicar(this.nave);this.aoSom(p.tipo==='cura'||p.tipo==='vida'?'vida':'coleta');this.pontos+=50;this.itensColetados++;}
  }
}

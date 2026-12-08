// Unifica teclado e múltiplos dedos sem alterar as regras da partida.
export class Entrada {
 constructor(){this.teclado=new Set();this.toques=new Map();this.alvoMouse=null;this.alvoToque=null;this.disparoMouse=false;this.pulsoMouse=false;this.automatico=false;}
 pressionar(tecla){this.teclado.add(tecla);}
 soltar(tecla){this.teclado.delete(tecla);}
 definirToque(id,teclas){this.toques.set(id,new Set(teclas));}
 soltarToque(id){this.toques.delete(id);}
 moverMouse(alvo){this.alvoMouse=alvo;}
 moverToque(alvo){this.alvoToque=alvo;}
 iniciarDisparoMouse(){this.disparoMouse=true;this.pulsoMouse=true;}
 pararDisparoMouse(){this.disparoMouse=false;}
 limparMouse(){this.alvoMouse=null;this.disparoMouse=false;this.pulsoMouse=false;}
 teclas(ativo=true){
  const r=new Set(this.teclado);for(const t of this.toques.values())for(const k of t)r.add(k);
  if(ativo){
   if(this.automatico||this.disparoMouse||this.pulsoMouse)r.add('Space');
   const alvo=this.alvoToque||this.alvoMouse;
   if(alvo&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].some(k=>r.has(k)))r.alvoMouse=alvo;
  }
  this.pulsoMouse=false;return r;
 }
 limpar(){this.teclado.clear();this.toques.clear();this.alvoToque=null;this.limparMouse();}
}
export function direcoesJoystick(dx,dy,raio){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!(raio>0))return {x:0,y:0,teclas:[]};
 const d=Math.hypot(dx,dy),f=d>raio?raio/d:1;
 if(d<raio*.18)return {x:0,y:0,teclas:[]};
 const a=dx/d,b=dy/d,teclas=[];
 if(a>.42)teclas.push('ArrowRight');else if(a<-.42)teclas.push('ArrowLeft');
 if(b>.42)teclas.push('ArrowDown');else if(b<-.42)teclas.push('ArrowUp');
 return {x:dx*f,y:dy*f,teclas};
}

// O Canvas pode estar centralizado com barras laterais ou verticais em tela cheia.
export function pontoMouse(clientX,clientY,rect,w,h,limitar=false){
 if(![clientX,clientY,rect.left,rect.top,rect.width,rect.height,w,h].every(Number.isFinite)||rect.width<=0||rect.height<=0||w<=0||h<=0)return null;
 const escala=Math.min(rect.width/w,rect.height/h);
 const x=(clientX-rect.left-(rect.width-w*escala)/2)/escala;
 const y=(clientY-rect.top-(rect.height-h*escala)/2)/escala;
 if(!limitar&&(x<0||x>w||y<0||y>h))return null;
 return {x:Math.max(0,Math.min(w,x)),y:Math.max(0,Math.min(h,y))};
}

// O deslocamento vertical mantém a nave visível acima do dedo.
// A mesma coordenada e velocidade do mouse são usadas pela lógica da nave.
export function pontoToque(clientX,clientY,rect,w,h,limitar=false){
 const p=pontoMouse(clientX,clientY,rect,w,h,limitar);
 if(!p)return null;
 const escala=Math.min(rect.width/w,rect.height/h);
 return {x:p.x,y:Math.max(0,p.y-Math.min(46,24/escala))};
}

// Unifica teclado e múltiplos dedos sem alterar as regras da partida.
export class Entrada {
 constructor(){this.teclado=new Set();this.toques=new Map();}
 pressionar(tecla){this.teclado.add(tecla);}
 soltar(tecla){this.teclado.delete(tecla);}
 definirToque(id,teclas){this.toques.set(id,new Set(teclas));}
 soltarToque(id){this.toques.delete(id);}
 teclas(){const r=new Set(this.teclado);for(const t of this.toques.values())for(const k of t)r.add(k);return r;}
 limpar(){this.teclado.clear();this.toques.clear();}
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

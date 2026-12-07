// Ranking local: somente partidas terminadas são registradas.
export class Ranking {
  static adicionar(lista, pontos, fases, resultado){
    return [...lista,{pontos,fases,resultado}].sort((a,b)=>b.pontos-a.pontos||b.fases-a.fases).slice(0,10);
  }
  static carregar(storage){
    try{
      const lista=JSON.parse(storage.getItem('star-impact-top-scores')||'[]');
      return Array.isArray(lista)?lista.filter(x=>x&&Number.isFinite(x.pontos)&&Number.isFinite(x.fases)).slice(0,10):[];
    }catch{return [];}
  }
  static salvar(storage,lista){try{storage.setItem('star-impact-top-scores',JSON.stringify(lista));}catch{}}
}

// Não depende de user-agent: exige paisagem em aparelhos de toque primário.
export function estadoOrientacao(movel,retrato){
 return {bloqueado:Boolean(movel&&retrato),paisagem:Boolean(movel&&!retrato)};
}
// A API é opcional, e pode rejeitar mesmo quando existe (por exemplo, Safari).
export async function solicitarPaisagem({app,documento,orientacao}){
 let fullscreen=documento.fullscreenElement===app;
 if(!fullscreen&&!documento.fullscreenElement&&typeof app.requestFullscreen==='function'){
  try{await app.requestFullscreen();fullscreen=documento.fullscreenElement===app;}catch{}
 }
 let travado=false;
 if(typeof orientacao?.lock==='function'){
  try{await orientacao.lock('landscape');travado=true;}catch{}
 }
 return {fullscreen,travado};
}

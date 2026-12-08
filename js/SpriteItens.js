// Ícones em pixel art; sem letras, com a mesma hitbox de 26 x 26.
const ICONES={
 vida:['.RR...RR.','RHH R RHH R'.replaceAll(' ',''),'RHRRRRRHR','RRRRRRRRR','.RRRRRRR.','..RRRRR..','...RRR...','....R....'],
 cura:['..OOOOO..','.OWWWWWO.','OWWGGGWWO','OWWGGGWWO','OGGGGGGGO','OGGGGGGGO','OWWGGGWWO','.OWWWWWO.','..OOOOO..'],
 escudo:['..BBBBB..','.BCCCCC B.'.replaceAll(' ',''),'BCHHHHHCB','BCH...HCB','BC.BBB.CB','BCBHHHBCB','.BCBHBCB.','..BCCCB..','...BBB...'],
 rapida:['......YY.','.....YHY.','....YHHY.','...YHHY..','..YHHYYY.','.YYYHHY..','....HY...','...HY....','..HY.....'],
 laser:['....V....','..VVHVV..','.VPHHHPV.','VPPHHPPVV','VPPHHPPVV','.VPHHHPV.','..VVHVV..','....V....'],
 missil:['......WW.','.....WHW.','....OWWO.','...OWWWO.','..OWYWO..','.OWWWO...','.ORRO....','ORO.YY...','OO.YY....'],
 triplo:['.Y...Y...','YHY.YHY..','YYY.YYY..','.Y...Y...','...YYY...','..YHHHY..','.YHHHHHY.','..YYYYY..','...OOO...'],
 plasma:['..BBBBB..','.BCCCHBB.','BCHWHHHCB','BCHWWWHCB','BCHWWWHCB','BCCHHHCCB','.BCCCCCB.','..BBBBB..']
};
const COR_ITEM={O:'#24314b',W:'#ebf9ff',H:'#fff9dd',R:'#fa5279',G:'#35dc9c',B:'#237eb2',C:'#62eaff',Y:'#ffc75a',V:'#8a46ce',P:'#df94ff'};
export function desenharItem(ctx,item){
 const m=ICONES[item.tipo]||ICONES.plasma,x=Math.round(item.x),y=Math.round(item.y),pulso=Math.floor(item.tempo*8)%4;
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#162943';ctx.fillRect(3,1,20,24);ctx.fillRect(1,4,24,18);
 ctx.fillStyle='#4a6383';ctx.fillRect(5,1,16,1);ctx.fillRect(1,6,1,14);ctx.fillRect(5,24,16,1);
 const ox=Math.floor((26-Math.max(...m.map(l=>l.length))*2)/2),oy=Math.floor((26-m.length*2)/2);
 for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++){const c=COR_ITEM[m[j][i]];if(c){ctx.fillStyle=c;ctx.fillRect(ox+2*i,oy+2*j,2,2);}}
 ctx.fillStyle='#eaffff';ctx.fillRect(2+pulso*7,2,2,2);ctx.fillRect(22-pulso*7,22,2,2);ctx.restore();
}

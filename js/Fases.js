// Cada setor tem um chefe, uma paleta e um tipo de cenário.
export const FASES=[
 'Espaço profundo','Planeta vulcânico','Fortaleza alienígena',
 'Oceano de nebulosas','Cavernas cristalinas','Estação orbital',
 'Abismo subterrâneo','Núcleo biomecânico','Bônus: ruínas flamejantes'
];
export const CHEFES=[
 {nome:'Piranha alienígena',forma:'piranha',cor:'#de577f',vida:320,intervalo:1.6,tiros:[0],amplitude:90,ritmo:1.4},
 {nome:'Escorpião',forma:'inseto',cor:'#f6a34f',vida:380,intervalo:1.5,tiros:[-65,65],amplitude:115,ritmo:1.7},
 {nome:'Couraçado',forma:'blindado',cor:'#9fbcfa',vida:440,intervalo:1.3,tiros:[-55,0,55],amplitude:75,ritmo:1},
 {nome:'Medusa astral',forma:'polvo',cor:'#d78eff',vida:500,intervalo:1.4,tiros:[-140,-70,0,70,140],amplitude:95,ritmo:1.5},
 {nome:'Serpente mecânica',forma:'serpente',cor:'#62d8c4',vida:560,intervalo:1.15,tiros:[-95,95],amplitude:100,ritmo:2},
 {nome:'Nave-mãe',forma:'mae',cor:'#e7c66b',vida:620,intervalo:.8,tiros:[-50,0,50],amplitude:65,ritmo:.8},
 {nome:'Kraken híbrido',forma:'hibrido',cor:'#fd8ed4',vida:680,intervalo:1.1,tiros:[-130,0,130],amplitude:100,ritmo:1.8},
 {nome:'Medusa biomecânica',forma:'final',cor:'#ff626e',vida:800,intervalo:.95,tiros:[-160,-80,0,80,160],amplitude:100,ritmo:1.6}
];

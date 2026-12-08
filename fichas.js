/* =====================================================================
   TAPit · Banco de fichas (copiado de la hoja "TAPit · Banco de fichas")
   - Oraciones: 5 tapas (artículo, sujeto, verbo, artículo, objeto).
     Para cada palabra: la correcta y sus errores de número, género y
     absurdo (null = no existe ese error).
   - Historias: 6 viñetas. Las 1–5 van bajo las tapas y la 6 es la imagen
     grande del final. Cada viñeta 2–5 tiene una versión incorrecta.
     Imágenes: img/historias/S1_2.png (correcta) y S1_2_mal.png (incorrecta).
   ===================================================================== */
const FICHAS = {
  L1: {
    tipo: 'oracion', imagen: 'Una mamá cepillándose los dientes',
    palabras: [
      { palabra: 'LA', numero: 'LAS', genero: 'EL', absurdo: null },
      { palabra: 'MAMÁ', numero: 'MAMÁS', genero: 'PAPÁ', absurdo: 'JIRAFA' },
      { palabra: 'SE CEPILLA', numero: 'SE CEPILLAN', genero: null, absurdo: 'SE PEINA' },
      { palabra: 'LOS', numero: 'EL', genero: 'LAS', absurdo: null },
      { palabra: 'DIENTES', numero: 'DIENTE', genero: null, absurdo: 'ZAPATOS' }
    ]
  },
  L2: {
    tipo: 'oracion', imagen: 'Un bebé abrazando su peluche',
    palabras: [
      { palabra: 'EL', numero: 'LOS', genero: 'LA', absurdo: null },
      { palabra: 'BEBÉ', numero: 'BEBÉS', genero: null, absurdo: 'CONEJO' },
      { palabra: 'ABRAZA', numero: 'ABRAZAN', genero: null, absurdo: 'COME' },
      { palabra: 'EL', numero: 'LOS', genero: 'LA', absurdo: null },
      { palabra: 'PELUCHE', numero: 'PELUCHES', genero: null, absurdo: 'SOL' }
    ]
  },
  L5: {
    tipo: 'oracion', imagen: 'Una bombera apagando el fuego de un carro',
    palabras: [
      { palabra: 'LA', numero: 'LAS', genero: 'EL', absurdo: null },
      { palabra: 'BOMBERA', numero: 'BOMBERAS', genero: 'BOMBERO', absurdo: 'PAYASO' },
      { palabra: 'APAGA', numero: 'APAGAN', genero: null, absurdo: 'COME' },
      { palabra: 'EL', numero: 'LOS', genero: 'LA', absurdo: null },
      { palabra: 'FUEGO', numero: 'FUEGOS', genero: null, absurdo: 'HELADO' }
    ]
  },
  L6: {
    tipo: 'oracion', imagen: 'Pingüinos caminando sobre la nieve',
    palabras: [
      { palabra: 'LOS', numero: 'EL', genero: 'LAS', absurdo: null },
      { palabra: 'PINGÜINOS', numero: 'PINGÜINO', genero: null, absurdo: 'ELEFANTES' },
      { palabra: 'CAMINAN', numero: 'CAMINA', genero: null, absurdo: 'COCINAN' },
      { palabra: 'SOBRE LA', numero: 'SOBRE LAS', genero: 'SOBRE EL', absurdo: null },
      { palabra: 'NIEVE', numero: null, genero: null, absurdo: 'SOPA' }
    ]
  },
  S1: {
    tipo: 'historia', titulo: "La plantita", imagenes: 'S1',
    vinetas: [
      { texto: "La niña planta una semilla.", mal: null },
      { texto: "La niña riega la maceta.", mal: "La niña juega con una pelota." },
      { texto: "Sale una plantita pequeña.", mal: "La tierra está seca." },
      { texto: "La planta crece con un botón.", mal: "La planta se seca." },
      { texto: "Se abre una flor roja.", mal: "Sale una zanahoria gigante." },
      { texto: "La niña abraza su flor feliz.", mal: null }
    ]
  },
  S2: {
    tipo: 'historia', titulo: "La leche derramada", imagenes: 'S2',
    vinetas: [
      { texto: "El niño se sirve leche.", mal: null },
      { texto: "Deja el vaso en el borde y acaricia a su perrito.", mal: "El niño se para en la silla." },
      { texto: "El vaso se cae y la leche se derrama.", mal: "El niño toma la leche tranquilo." },
      { texto: "El niño limpia la leche con un trapeador.", mal: "El niño le tira las galletas al perrito." },
      { texto: "Mamá le sirve otro vaso.", mal: "Mamá le da un helado al perrito." },
      { texto: "El niño toma su leche feliz.", mal: null }
    ]
  },
  S3: {
    tipo: 'historia', titulo: "El globo", imagenes: 'S3',
    vinetas: [
      { texto: "El niño recibe un globo rojo.", mal: null },
      { texto: "El niño suelta la cuerda para aplaudir.", mal: "El niño se enoja y no suelta el globo." },
      { texto: "El globo se va volando.", mal: "El globo se cae al suelo." },
      { texto: "El niño llora mirando el cielo.", mal: "El niño se ríe y baila." },
      { texto: "La abuela le amarra otro globo a la muñeca.", mal: "La abuela le da una escoba." },
      { texto: "El niño camina feliz con su globo.", mal: null }
    ]
  },
  S4: {
    tipo: 'historia', titulo: "Lavarse las manos", imagenes: 'S4',
    vinetas: [
      { texto: "El niño juega con tierra.", mal: null },
      { texto: "El niño mira sus manos sucias.", mal: "El niño se come una galleta con las manos sucias." },
      { texto: "El niño abre el caño del lavadero.", mal: "El niño se limpia las manos en el polo." },
      { texto: "El niño se echa jabón en las manos.", mal: "El niño se echa jabón en el pelo." },
      { texto: "El niño se seca las manos con la toalla.", mal: "El niño salpica agua por todo el baño." },
      { texto: "El niño muestra sus manos limpias para comer.", mal: null }
    ]
  }
};
FICHAS.L3 = FICHAS.S1;   // L3 = La plantita
FICHAS.L4 = FICHAS.S2;   // L4 = La leche derramada

// Fichas de cada familia (por código de familia)
const FAMILIAS = {
  FAM1: ['L1', 'L2', 'L3', 'L4', 'S3', 'S4', 'L5', 'L6'],   // Salvador
  FAM2: ['L1', 'L2', 'L3', 'L4', 'S3', 'S4', 'L5', 'L6']    // Leonardo
};

function fichaTexto(key) {
  const f = FICHAS[key];
  if (!f) return key;
  if (f.tipo === 'historia') return 'Historia: ' + f.titulo;
  const t = f.palabras.map((p) => p.palabra).join(' ').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/* Pictogramas de ARASAAC (número fijo) o búsqueda automática */
const PICTOS = { 'MAMÁ': 2458, 'PAPÁ': 31146 };
const PICTOS_BUSCAR = {
  'SE CEPILLA': 'cepillarse los dientes', 'SE CEPILLAN': 'cepillarse los dientes', 'SE PEINA': 'peinarse',
  'DIENTES': 'dientes', 'DIENTE': 'diente', 'MAMÁS': 'madres', 'BEBÉS': 'bebés', 'PELUCHES': 'peluche',
  'EL': 'el', 'LA': 'la', 'LOS': 'los', 'LAS': 'las',
  'SOBRE LA': 'sobre', 'SOBRE LAS': 'sobre', 'SOBRE EL': 'sobre', 'PINGÜINOS': 'pingüino', 'PINGÜINO': 'pingüino',
  'ELEFANTES': 'elefante', 'CAMINAN': 'caminar', 'CAMINA': 'caminar', 'COCINAN': 'cocinar', 'NIEVE': 'nieve', 'SOPA': 'sopa',
  'BOMBERA': 'bombera', 'BOMBERAS': 'bombera', 'BOMBERO': 'bombero', 'PAYASO': 'payaso', 'APAGA': 'apagar',
  'APAGAN': 'apagar', 'COME': 'comer', 'FUEGO': 'fuego', 'FUEGOS': 'fuego', 'HELADO': 'helado'
};

/* Frases que dice la app (también las usa audio/textos.js para generar los audios) */
function listaNumeros(nums) {
  if (nums.length === 1) return String(nums[0]);
  return nums.slice(0, -1).join(', ') + ' y ' + nums[nums.length - 1];
}

function preguntaOracion(ficha, step, a, b) {
  const w = (i) => ficha.palabras[i - 1].palabra.toLowerCase();
  const n = step.tapa; const A = a.toLowerCase(); const B = b.toLowerCase();
  if (n === 1) return '¿Es ' + A + ' ' + w(2) + ' o ' + B + ' ' + w(2) + '?';
  if (n === 2) return '¿Es ' + w(1) + ' ' + A + ' o ' + w(1) + ' ' + B + '?';
  if (n === 3) return '¿' + cap(w(1) + ' ' + w(2)) + ' ' + A + ' o ' + w(1) + ' ' + w(2) + ' ' + B + '?';
  if (n === 4) return '¿Es ' + A + ' ' + w(5) + ' o ' + B + ' ' + w(5) + '?';
  return '¿Es ' + w(4) + ' ' + A + ' o ' + w(4) + ' ' + B + '?';
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function preguntaHistoria(a, b) {
  return '¿Qué pasa después? ¿' + a.replace(/\.$/, '') + '? ¿O ' + b.charAt(0).toLowerCase() + b.slice(1).replace(/\.$/, '') + '?';
}

function textoCompleto(ficha) {
  if (ficha.tipo === 'historia') return ficha.vinetas.map((v) => v.texto).join(' ');
  const t = ficha.palabras.map((p) => p.palabra).join(' ').toLowerCase();
  return cap(t);
}

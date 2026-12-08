// Lista todas las frases que dice la app y escribe audio/textos.json (frase -> archivo mp3).
// Correr después de cambiar fichas.js:  node audio/textos.js   y luego   python audio/generar.py
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'fichas.js'), 'utf8') +
  '\nthis.FICHAS = FICHAS; this.T = { listaNumeros, preguntaOracion, preguntaHistoria, textoCompleto };', ctx);
const { FICHAS, T } = ctx;

const frases = new Set(['¡Muy bien!']);
// Tapas visibles posibles (mismas reglas que elegirOcultas en app.js)
[[1, 4], [1, 5], [2, 4], [2, 5], [1, 3, 5], [1, 3, 4], [1, 2, 4]]
  .forEach((v) => frases.add('Sube las tapas ' + T.listaNumeros(v)));

for (const ficha of new Set(Object.values(FICHAS))) {
  frases.add(T.textoCompleto(ficha));
  if (ficha.tipo === 'historia') {
    ficha.vinetas.forEach((v) => {
      if (!v.mal) return;
      frases.add(T.preguntaHistoria(v.texto, v.mal));
      frases.add(T.preguntaHistoria(v.mal, v.texto));
    });
  } else {
    ficha.palabras.forEach((p, i) => {
      frases.add('¡Muy bien! ' + p.palabra.toLowerCase());
      ['numero', 'genero', 'absurdo'].forEach((t) => {
        if (!p[t]) return;
        frases.add(T.preguntaOracion(ficha, { tapa: i + 1 }, p.palabra, p[t]));
        frases.add(T.preguntaOracion(ficha, { tapa: i + 1 }, p[t], p.palabra));
      });
    });
  }
}

const out = {};
[...frases].sort().forEach((f) => { out[f] = crypto.createHash('md5').update(f).digest('hex').slice(0, 12) + '.mp3'; });
fs.writeFileSync(path.join(__dirname, 'textos.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length + ' frases en audio/textos.json');

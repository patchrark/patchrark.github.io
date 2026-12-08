"""Genera los audios de TAPit con Edge TTS (voces neuronales de Microsoft).

Necesita internet y:  pip install edge-tts
Desde la carpeta del repositorio:
  python audio/generar.py            genera solo los audios que faltan
  python audio/generar.py --todo     los vuelve a generar todos (por ejemplo, al cambiar de voz)
  python audio/generar.py --muestra  graba una frase con varias voces en audio/muestras/ para elegir
Las frases salen de audio/textos.json (se arma con:  node audio/textos.js).
"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

VOZ = 'es-PE-CamilaNeural'
VELOCIDAD = '-10%'   # algo más lenta, para niños
TONO = '+0Hz'
VOCES_MUESTRA = ['es-PE-CamilaNeural', 'es-MX-DaliaNeural', 'es-US-PalomaNeural', 'es-CO-SalomeNeural', 'es-PE-AlexNeural']
FRASE_MUESTRA = 'Sube las tapas 1, 3 y 5. ¿Es la mamá o las mamá? ¡Muy bien! La niña riega la maceta.'

CARPETA = Path(__file__).parent


async def grabar(texto, archivo, voz):
    await edge_tts.Communicate(texto, voz, rate=VELOCIDAD, pitch=TONO).save(str(archivo))


async def main():
    if '--muestra' in sys.argv:
        (CARPETA / 'muestras').mkdir(exist_ok=True)
        for voz in VOCES_MUESTRA:
            await grabar(FRASE_MUESTRA, CARPETA / 'muestras' / (voz + '.mp3'), voz)
            print('muestra:', voz)
        return
    frases = json.loads((CARPETA / 'textos.json').read_text(encoding='utf-8'))
    todo = '--todo' in sys.argv
    hechos = 0
    for texto, nombre in frases.items():
        archivo = CARPETA / nombre
        if archivo.exists() and not todo:
            continue
        await grabar(texto, archivo, VOZ)
        hechos += 1
        print(f'{hechos}: {texto}')
    usados = set(frases.values())
    for viejo in CARPETA.glob('*.mp3'):
        if viejo.name not in usados:
            viejo.unlink()
    print(f'Listo: {hechos} audios nuevos, {len(usados)} en total.')


asyncio.run(main())

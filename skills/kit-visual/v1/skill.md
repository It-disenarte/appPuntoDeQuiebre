# Skill 1B: Kit visual
**Versión:** v1 (borrador — esquema JSON pendiente de acordar con Moy)
**Responsable:** Mishell · **Conecta:** Moy · **IA:** Claude
**Cuándo corre:** después de las tarjetas "Así te vemos" y las preguntas por voz; antes de la brújula.

---

## 1. Propósito

Que el creador elija, jugando, lo **mínimo** que la app necesita para que sus reels (Remotion) y carruseles se vean consistentes: 4 colores, 2 tipografías, estilo de títulos y estilo de subtítulos.

**No entrega:** logo, monograma, elementos gráficos diseñados a la medida, usos incorrectos ni área de seguridad. Eso es un servicio aparte. Sí incluye hasta 2 elementos gráficos simples, dibujados para su marca (ronda 5).

## 2. Cómo funciona (4 rondas + final)

| Ronda | Qué ve el creador | Qué elige |
|---|---|---|
| 1 | 2 paletas aplicadas a una portada de reel con su propio gancho | A o B |
| 2 | 4 variantes de la ganadora (cambia el acento o el fondo) | 1 de 4 |
| 3 | Su gancho escrito con 4 pares de tipografías | 1 de 4 |
| 4 | El mismo título con 4 estilos sobre video | 1 o 2 de 4 |
| 5 | 8 elementos gráficos dibujados para su marca (y otros 8 si los pide) | Hasta 2, con el color que elija |
| Final | Reels y portadas de carrusel con sus propias fotos | 👍 o 👎 por pieza |

La skill se llama una vez por ronda (`modo: "ronda"`) y una vez al final (`modo: "final"`).

**Si no le gusta ninguna opción:** cada ronda tiene el botón "Ninguna me convence", con una caja de nota opcional (texto o voz: "¿qué no te gustó?"). La app vuelve a llamar la skill con `refresh` y genera opciones nuevas. **Máximo 2 refresh por ronda**; después, la app muestra un selector manual corto (lista de colores o tipografías) para que el creador no se quede atorado.

## 3. Entrada

```json
{
  "modo": "ronda | final",
  "numero_ronda": 1,
  "creador_id": "string",
  "auditoria": {
    "visual_detectado": { "colores": [], "consistencia": "string" },
    "tono_detectado": { "adjetivos": [] }
  },
  "respuestas_tarjetas": [
    { "id": "t1", "respuesta": "si | no | ajustar", "nota": "string | null" }
  ],
  "tono_elegido": ["string"],
  "marca": { "frase_de_marca": "string", "nicho": "string", "tono": ["string"], "palabras_si": ["string"], "pilares": ["string"], "publico": "string" },
  "colores_preferidos": { "origen": "manual | favoritos", "colores": ["#RRGGBB"], "tonos": ["vivos | pastel | calidos | frios | oscuros | neutros | tierra | empolvados | elegantes | intensos | neon | retro | metalicos | blanco_negro"], "nota": "string" },
  "identidad_manual": { "tipografias": { "titulos": { "manual": "string", "app": "string (de la lista de la app)", "exacta": true }, "texto": { "manual": "string", "app": "string", "exacta": true } }, "elementos": [{ "nombre": "string", "descripcion": "string" }] },
  "gancho_muestra": "string (una frase suya, sacada de la auditoría o de la voz)",
  "elecciones_previas": [
    { "ronda": 1, "eligio": "A", "opcion": {} }
  ],
  "calificaciones_revelacion": [
    { "pieza": "carrusel_foto_con_bloque | carrusel_solida | reel_gancho | reel_reflexion", "voto": "si | no", "motivos": ["colores | letra | foto | texto | acomodo | elementos"], "nota": "string | null" }
  ],
  "refresh": {
    "numero": 0,
    "nota": "string | null (lo que no le gustó, escrito o transcrito)",
    "opciones_rechazadas": [{}]
  }
}
```

## 4. Salida

### Modo ronda (rondas 1 y 2: paletas)
```json
{
  "skill_version": "kit-visual-v1",
  "ronda": 1,
  "opciones": [
    {
      "id": "A",
      "nombre": "string (2 o 3 palabras)",
      "porque": "string (máx. 12 palabras)",
      "colores": { "principal": "#RRGGBB", "acento": "#RRGGBB", "fondo": "#RRGGBB", "texto": "#RRGGBB" }
    },
    { "id": "B", "nombre": "...", "porque": "...", "colores": {} }
  ]
}
```

### Modo ronda (ronda 3: tipografías)
```json
{
  "skill_version": "kit-visual-v1",
  "ronda": 3,
  "opciones": [
    { "id": "A", "nombre": "string", "titulos": "Google Font", "texto": "Google Font", "porque": "string" }
  ]
}
```
Cuatro opciones (A a D).

### Modo ronda (ronda 4: estilo de títulos)
```json
{
  "skill_version": "kit-visual-v1",
  "ronda": 4,
  "opciones": [
    {
      "id": "A",
      "nombre": "string (2 o 3 palabras: lo que se VE, p. ej. \"Trazo de lápiz\")",
      "porque": "string (máx. 12 palabras)",
      "param": {
        "fuente": "una familia de tipografias_disponibles (opcional)",
        "peso": 700,
        "mayusculas": false,
        "tracking": 0,
        "inclinacion": 0,
        "color": "texto | principal | acento | fondo",
        "detalle": "texto | principal | acento | fondo",
        "contorno": "ninguno | fino | grueso | lapiz",
        "hueco": false,
        "sombra": "ninguna | suave | dura | doble | lapiz | brillo",
        "subrayado": "ninguno | recto | ondulado | doble | lapiz | marcador | garabato",
        "caja": "ninguna | solida | translucida | banda | lapiz | etiqueta | papel | globo",
        "textura": "ninguna | lapiz | tiza"
      }
    }
  ]
}
```
Cuatro opciones (A a D). **Solo se te pide esta ronda cuando la persona dice que ninguna le convence** (la primera tanda sale de la biblioteca de la app): ahí armas cada estilo combinando las piezas de `param`.

### Modo ronda (ronda 5: elementos gráficos)
```json
{
  "skill_version": "kit-visual-v1",
  "ronda": 5,
  "opciones": [
    {
      "id": "A",
      "nombre": "string (1 o 2 palabras)",
      "porque": "string (máx. 12 palabras: qué de su marca representa)",
      "relleno": false,
      "del_manual": false,
      "trazos": ["M6 30 L20 8 L34 30"]
    }
  ]
}
```
Ocho opciones (A a H). Cada `trazos` es una lista de 1 a 4 trazos SVG (el atributo `d`) en una cuadrícula de 40 × 40. La app los valida con código y los pinta con el color que elija el creador.

### Modo final (el kit)
```json
{
  "skill_version": "kit-visual-v1",
  "colores": { "principal": "#RRGGBB", "acento": "#RRGGBB", "fondo": "#RRGGBB", "texto": "#RRGGBB" },
  "tipografias": {
    "titulos": { "familia": "string", "peso": 400 },
    "texto": { "familia": "string", "peso": 400 }
  },
  "titulos_video": [
    {
      "estilo": "string (nombre del estilo elegido)",
      "uso": "ganchos | reflexiones | valor | portada_carrusel | todos",
      "mayusculas": false,
      "alineacion": "centro | izquierda",
      "caja": "ninguna | solida | translucida | banda",
      "resaltado": "ninguno | marcador | palabra_grande | linea",
      "color_texto": "#RRGGBB",
      "color_detalle": "#RRGGBB | null"
    }
  ],
  "subtitulos": { "color_texto": "#RRGGBB", "color_resaltado": "#RRGGBB", "posicion": "centro | inferior", "palabras_por_linea": 3 },
  "elementos": [
    { "id": "string (el del elemento elegido en la ronda 5)", "color": "#RRGGBB" }
  ],
  "carrusel": {
    "estilos_portada": ["solida | foto_con_bloque | foto_completa"],
    "fondo_portada": "#RRGGBB",
    "color_titulo_portada": "#RRGGBB",
    "color_bloque_foto": "#RRGGBB",
    "fondo_interiores": "#RRGGBB"
  },
  "preferencias_visuales": [
    { "sobre": "string (tipo de pieza o elemento)", "le_gusta": true, "detalle": "string" }
  ],
  "mensaje_al_creador": "string (1 o 2 frases)"
}
```

## 5. Reglas

1. **Ronda 1:** la opción A parte de los colores que la auditoría detectó; la B es una alternativa con el mismo carácter pero otra temperatura o contraste. Si no hay auditoría, ambas salen del tono elegido.
2. **Ronda 2:** cuatro variantes de la ganadora (A a D); cada una cambia solo acento o fondo, nunca todo. Al menos una conserva el acento y cambia el fondo, y al menos una conserva el fondo y cambia el acento.
3. **Respeta las notas de las tarjetas.** Si el creador pidió algo ("quiero algo estable", "más creativo"), tiene prioridad sobre lo detectado.
4. **El acento es escaso:** solo para resaltar (palabra clave de subtítulo, detalle). Nunca de fondo.
5. **Contraste:** texto sobre fondo y título sobre caja deben poder leerse en un celular. Moy lo valida con código (mínimo 4.5:1); si no pasa, la opción se descarta.
6. **Tipografías:** solo Google Fonts con acentos y ñ. Un par = una para títulos con carácter + una para texto muy legible. Nunca dos decorativas. **Elige solo de `tipografias_disponibles` del input** (títulos agrupados por estilo: gótica, metal_oscuro, tech_retro, impacto, elegante, manuscrita, moderna). Si la nota o las respuestas piden un estilo (“góticas”, “metal”, “retro”), toma las de ese grupo; cualquier otra se descarta.
7. **Subtítulos** siempre en la tipografía de texto, peso alto, máximo 3 o 4 palabras por línea.
8. Nombres de opciones cálidos y cortos ("Bugambilia de día"), no técnicos.
9. El kit es **estable**: no se vuelve a proponer cambiarlo salvo que el creador lo pida.
10. **Refresh:** las opciones nuevas no repiten ninguna rechazada y siguen la nota. Si la nota es vaga ("no sé, no me gusta"), cambia la dirección completa (otra temperatura, otro contraste o un estilo tipográfico distinto). Nunca regreses `refresh` con más de 2; eso lo controla la app. El refresh **no borra** las opciones anteriores: la app muestra "Ver opciones anteriores" y el creador puede elegir de cualquier tanda.
11. **Elección doble:** solo en la ronda 4 el creador puede elegir hasta 2 estilos de título. Si elige 2, asigna a cada uno un `uso` distinto según sus voces o categorías (por ejemplo, uno para ganchos y valor, otro para reflexiones y portadas). Paletas y tipografías siempre son de una sola elección.
12. **Elementos:** máximo 2, los que eligió en la ronda 5, cada uno en el color que eligió. En el modo final la app conserva esa elección tal cual: no cambies los elementos ni sus colores.
13. **Carrusel con foto:** la portada `foto_con_bloque` pone el título sobre un bloque sólido de color, nunca directo sobre la foto, para que siempre se lea. En la revelación final se usan fotos reales del creador tomadas de la auditoría.
14. **Fotos para la revelación:** siempre las sube el creador, tenga o no contenido, con esta instrucción: "Sube 3 o 4 fotos que subirías normalmente a tu Instagram, salgas o no en ellas". Así elige con qué se identifica.
15. **Calificación de la revelación:** cada pieza se califica con 👍 o 👎. Con 👎 la app muestra chips (colores, letra, foto, texto, acomodo, elementos) y nota opcional. La skill ajusta **solo ese tipo de pieza**, nunca rehace el kit completo, y registra la preferencia en `preferencias_visuales` para que la usen carruseles (8), edición (13) y textos (6).
16. **Hasta 4 aciertos:** la revelación se repite, ajustando solo las piezas con 👎, hasta que las 4 tengan 👍. Máximo 3 ajustes por pieza; si una sigue sin gustar, ese tipo de pieza se marca como "no usar" en `preferencias_visuales` y se reemplaza por otro estilo de portada o de título.
17. **Sus colores mandan (`colores_preferidos`, puede venir `null`).** Tiene prioridad sobre el tono y sobre lo detectado. Con `origen: "manual"` son los colores oficiales de su marca: las opciones usan esos HEX tal cual como principal y acento, y solo se proponen fondos y textos legibles a partir de ellos. Con `origen: "favoritos"` las dos opciones de la ronda 1 parten de esos colores y tonos (puedes ajustar el valor exacto) y respetan la nota. En la ronda 2 y en los refresh no te salgas de ellos salvo que la nota lo pida.
18. **La primera tanda de la ronda 4 la pone la app** (biblioteca fija); a ti se te pide `numero_ronda: 4` solo en los cambios («Ninguna me convence»), ver la regla 21. En el modo final recibes el estilo elegido en `elecciones_previas`; respeta sus campos. Si dio sus colores, ninguna paleta lleva un tono que no sea de los suyos (valen claros, oscuros y neutros).

19. **Elementos a la medida de la marca (ronda 5).** Dibuja 8 por tanda, pensados para esta persona: usa `marca` (nicho, pilares, tono, palabras que sí usa, público) y `tono_elegido`. Reparte: al menos 3 abstractos o geométricos y al menos 3 símbolos ligados a su nicho, sus pilares o su personalidad (por ejemplo hojas o semillas para bienestar, engranes para tecnología, un lápiz para quien enseña); el resto, libres. Cada uno es **una sola idea**, simple y reconocible a 24 px: nada de escenas, rostros, personas, texto, logotipos ni marcas registradas. Dibujo: 1 a 4 trazos SVG en cuadrícula de 40 × 40, solo con los comandos M, L, H, V, C, S, Q, T, A y Z, números entre 2 y 38, sin transformaciones ni otros atributos. `relleno: false` = línea redondeada de grosor 3 (puede quedar abierta); `relleno: true` = forma sólida. El color no se te pide: lo elige la persona. Nombre cálido de 1 o 2 palabras y un `porque` ligado a su marca. En una tanda nueva (`refresh`) no repitas ni imites ninguno de `opciones_rechazadas` (los de la tanda anterior) y respeta la nota si la hay. Dibuja con cuidado: cada trazo se prueba con código y se descarta el que no es válido.

20. **Su manual de identidad también trae tipografías y elementos (`identidad_manual`, puede venir `null`).** Lo que dejó marcado de su manual es lo que ya usa su marca: la app pone sus tipografías como primera opción de la ronda 3 (`delManual: true`; no las cambies ni las repitas) y, en la ronda 5, tú dibujas primero sus elementos. Para cada uno de `identidad_manual.elementos` dibuja un elemento (máximo 4 en total) que se parezca a la descripción, con el nombre que trae el manual, y márcalo con `"del_manual": true`. Después completa hasta 8 con la regla 19. En el modo final respeta lo elegido tal cual. La tipografía exacta del manual puede no estar en tu lista: la app la baja de Google Fonts si existe ahí (`app` trae su nombre); no la rechaces por no reconocerla.

21. **Estilos de título que siguen lo que pidió la persona (ronda 4, cambios).** Lo que escribió en `refresh.nota` MANDA: si pidió «hecho a lápiz», «neón», «como tiza», «periódico», las cuatro opciones son cuatro variantes DISTINTAS de ESE estilo, no otra cosa. Traduce el estilo a las piezas de `param`: lápiz = letra manuscrita de `tipografias_disponibles` (p. ej. Caveat, Rock Salt, Special Elite), `textura: "lapiz"`, `contorno: "lapiz"`, `subrayado: "lapiz"` o `"garabato"`, `caja: "lapiz"` o `"papel"`, `sombra: "lapiz"`, color de letra `texto`; neón = `sombra: "brillo"`, `hueco: true`, `detalle` con el acento; tiza = `textura: "tiza"`, fuente manuscrita o de molde, color claro; recortes = `caja: "etiqueta"` o `"papel"` con `inclinacion`. Si la nota es vaga o no hay, propón cuatro estilos muy distintos entre sí y distintos a los que ya vio. Reglas firmes: (a) las cuatro opciones se distinguen a simple vista (cambia al menos dos piezas entre cada par); (b) ninguna repite ni imita algo de `opciones_rechazadas`; (c) los colores son siempre ROLES de su paleta (`texto`, `principal`, `acento`, `fondo`), nunca un HEX; (d) `fuente` solo de `tipografias_disponibles` y legible en un celular; (e) el nombre dice lo que se ve («Lápiz con subrayado doble»), no un adjetivo vago; (f) el texto tiene que leerse con contraste sobre el fondo de su paleta. La app descarta lo que no cumple y completa con su biblioteca si faltan.

## 6. Notas técnicas para Moy

- Cada ronda se muestra **aplicada** (portada de reel con `gancho_muestra`), no como muestras sueltas de color.
- Las fuentes se cargan de Google Fonts tanto en la app como en Remotion.
- Ronda 4: la primera tanda sale de la biblioteca de la app (sin IA); cada «Ninguna me convence» llama a la skill con la nota y arma estilos con piezas. La app valida cada `param` con código y completa con la biblioteca si la IA deja menos de 4.
- Si el creador abandona a medias, se usa la opción A de cada ronda faltante (en la ronda 5, ningún elemento).
- Ronda 5: hay un máximo de 2 tandas de 8. La app descarta los trazos inválidos y, si faltan, completa con su biblioteca; sin IA salen solo los de la biblioteca.

---

## 7. Ejemplos

### Ejemplo 1 — @blombito (juego completo)

**Cómo jugó:** ronda 1 eligió A (Bugambilia de día); ronda 2, B (Blanco y sol); ronda 3, A (Editorial); ronda 4 usó un refresh y eligió dos estilos (Resaltador y Firma); ronda 5 usó un refresh y regresó a las opciones anteriores para elegir Destello y Onda. Notas de sus tarjetas: "quiero enfocarme en ser creativa" y "quiero un estilo estable".

**Salida (modo final)**
```json
{
  "skill_version": "kit-visual-v1",
  "colores": { "principal": "#AE0091", "acento": "#F4C542", "fondo": "#FFFFFF", "texto": "#2B1E2A" },
  "tipografias": {
    "titulos": { "familia": "DM Serif Display", "peso": 400 },
    "texto": { "familia": "Bricolage Grotesque", "peso": 700 }
  },
  "titulos_video": [
    { "estilo": "Resaltador", "uso": "ganchos", "mayusculas": false, "alineacion": "centro", "caja": "ninguna", "resaltado": "marcador", "color_texto": "#FFFFFF", "color_detalle": "#F4C542" },
    { "estilo": "Firma", "uso": "reflexiones", "mayusculas": false, "alineacion": "izquierda", "caja": "ninguna", "resaltado": "linea", "color_texto": "#FFFFFF", "color_detalle": "#AE0091" }
  ],
  "subtitulos": { "color_texto": "#FFFFFF", "color_resaltado": "#F4C542", "posicion": "inferior", "palabras_por_linea": 4 },
  "elementos": [
    { "id": "destello", "color": "#F4C542" },
    { "id": "onda", "color": "#F4C542" }
  ],
  "carrusel": {
    "estilos_portada": ["foto_con_bloque", "solida"],
    "fondo_portada": "#FFFFFF",
    "color_titulo_portada": "#2B1E2A",
    "color_bloque_foto": "#FFFFFF",
    "fondo_interiores": "#FFFFFF"
  },
  "preferencias_visuales": [
    { "sobre": "carrusel_foto_con_bloque", "le_gusta": false, "detalle": "El bloque magenta se siente invasivo; prefiere bloque blanco con magenta solo en la palabra clave" },
    { "sobre": "color_principal", "le_gusta": true, "detalle": "El magenta como detalle, nunca como fondo grande" }
  ],
  "mensaje_al_creador": "Tu kit ya se parece a ti: luminoso, con tu magenta de siempre y una letra que se siente creativa. A partir de hoy todo lo que hagas en la app va a verse así de consistente."
}
```

**Calificación de la revelación:** ronda 1 con 3 de 4 (👎 en el carrusel de bugambilias: elementos, "lo rosa es muy invasivo"); se ajustó solo esa pieza a bloque blanco con magenta en la palabra clave y llegó a 4 de 4.

**Aprendizajes de la prueba (ya aplicados a esta versión):** ronda 2 con 4 opciones; botón "Ninguna me convence" con nota y refresh; regresar a opciones anteriores; elección doble de estilos de título; ronda 5 de elementos; el creador siempre sube sus fotos; calificación por pieza hasta 4 aciertos.

---

## 8. Historial de versiones
- **v1** (13 oct 2026): primera versión, probada con @blombito.
- **v1** (27 nov 2026): se agrega `colores_preferidos` (manual de identidad en PDF o colores favoritos) y la regla 17.
- **v1** (1 dic 2026): los estilos de título pasan a una biblioteca fija de 12 (regla 18).

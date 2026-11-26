# Bitácora de construcción del Caso 04

Registro de clases para profesoras de música. Prototipo construido con Claude Code el 26 de noviembre de 2026, antes de las entrevistas. Todo lo que aparece aquí describe la app real o las decisiones tomadas durante su construcción. No contiene datos de investigación: las entrevistas no se han hecho.

## Qué hay en esta carpeta

| Archivo | Qué es |
|---|---|
| `pantallas/` | Seis pantallas de la app, en modo claro y oscuro, a tamaño de iPhone, con alumnos inventados |
| `Mapa de navegacion.png` | Arquitectura de la app: pantallas, acciones y qué información pasa de una a otra |
| `exploracion visual/` | Las tres rondas de bocetos visuales que llevaron al diseño final |
| `fuentes/` | El archivo con el que se dibuja el mapa, por si hay que cambiarlo |
| `Bitacora de construccion.md` | Este documento |

Las imágenes se regeneran con `node scripts/capturas.mjs`, con la app y los bocetos servidos en local.

## 1. Punto de partida

El CLAUDE.md del proyecto fijaba un solo flujo: registrar una clase en menos de un minuto y ver el historial del alumno. Las decisiones de base:

- **Web instalable (PWA), no app nativa.** Se prueba en el teléfono de las profesoras sin pasar por tiendas de aplicaciones. La lógica va separada de la interfaz para poder envolverla como app nativa más adelante.
- **Datos solo en el teléfono.** No hay servidor ni cuentas. A cambio, la app incluye copia de seguridad desde el primer día: si se pierde el teléfono, se pierde todo.
- **Seudónimos.** Los alumnos son menores de entre 3 y 10 años. La app no guarda nombres, edades ni fotos.

## 2. Cambio de rumbo: la IA en el centro

A mitad de la construcción se aclaró la visión: el registro de clase existe para alimentar a una IA que propone qué mejorar y cómo plantear la siguiente clase. Esto cambió:

- **Los campos del registro** pasaron de «qué se trabajó / qué queda pendiente» a «qué vio, qué le costó, qué le resultó fácil». Son los datos que necesita la guía. Están pendientes de confirmar en las entrevistas.
- **Apareció la guía** en la ficha de cada alumno: propuestas para mejorar, para aprovechar y para la próxima clase. Cada una explica en una línea por qué se propone, y la profesora la acepta, la edita o la descarta.
- **Lo aceptado vuelve a la clase siguiente:** aparece arriba del formulario de registro.

La guía actual no usa IA. Repite lo anotado con plantillas fijas, y la interfaz lo dice. Sirve para probar con las profesoras si revisar una guía así les resulta útil antes de pagar por una IA real.

## 3. Decisiones sobre la IA, todavía sin construir

- **Sin chat.** La IA da su guía en un apartado de la ficha. Un chat exige escribir y leer mucho, y choca con el uso rápido entre clase y clase.
- **Acceso con contraseña solo para las dos profesoras**, y un límite de gasto en la cuenta del servicio de IA.
- **Un pequeño servidor** guardará la clave de la IA. Propuesta: que no guarde los registros, solo que los pase a la IA.
- **Fuentes con licencia abierta.** Que un texto sea gratis en internet no significa que se pueda usar, y citarlo no da permiso para meterlo entero en la app. Casi todo lo abierto sobre música en la infancia es de uso no comercial, y el piloto con clases de pago probablemente cuenta como comercial. La mejor fuente es el material propio de las profesoras.

### La IA durante el piloto: «Mago de Oz»

La suscripción personal de Claude no cubre una app propia: la API se factura aparte. Para validar la guía sin coste se eligió el método «Mago de Oz», habitual en investigación UX. La app prepara una petición con el historial del alumno, solo con seudónimo, y unas reglas fijas. Esa petición se envía desde el teléfono, una persona la pega en Claude y la respuesta se pega de vuelta en la app, que la convierte en propuestas para aceptar, editar o descartar. Así se comprueba si la guía sirve antes de pagar por automatizarla. Cuando se automatice, la petición será la misma, con Opus 5.5 en esfuerzo bajo, y un coste estimado de unos 3 o 4 dólares al mes para dos profesoras.

## 4. Exploración visual

Tres rondas, todas en `exploracion visual/`:

1. **Tres direcciones** (Pentagrama, Familia del portfolio y Tres colores). Se aplicaron los colores y las fuentes del portfolio, y el resultado no convenció: la cabecera negra y el ocre pesaban demasiado en un teléfono.
2. **Dos estilos estándar** (iPhone y Android). Correctos, pero demasiado simples. Como las profesoras usan los dos sistemas, ninguno servía en exclusiva.
3. **Cuatro opciones** con paletas y fuentes de la base de datos de ui-ux-pro-max. Su recomendación automática (estilo «arcilla» y letra Comic Neue) se descartó: era un diseño para niños, y quien usa la app es la profesora. Se eligió la opción «Estudio», con un modo oscuro inspirado en la opción «Noche» pero sobre negro.

Ajustes posteriores, uno por cada crítica:

- **«Parece una interfaz de Linux».** Se redujo la paleta a un solo color de acento: el verde azulado significa acción o propuesta pendiente, y todo lo demás va en neutros.
- **«Le falta carácter musical».** Se añadió un pentagrama en la ficha, con una nota por clase registrada. Es el único elemento decorativo y está en un solo sitio. La altura de las notas no representa ningún dato.
- **«La primera pantalla parece hecha por IA».** Se quitaron la ilustración, el titular y los tres pasos numerados. Ahora la pantalla permite crear el primer alumno directamente.
- **La letra.** Se pasó de Atkinson Hyperlegible a Mulish, la letra del portfolio. Va dentro de la app para que funcione sin conexión.
- **Navegación.** Dos pestañas, Alumnos y Ajustes, con la copia de seguridad dentro de Ajustes.

## 5. Accesibilidad

- Todas las parejas de texto y fondo cumplen WCAG 2.1 AA, con un contraste de 4,5 a 1 o más, en los dos modos. Se midieron con la fórmula de WCAG, no a ojo.
- Los bordes de los campos de texto tienen 3 a 1 de contraste (criterio 1.4.11). Fue el único fallo encontrado en la primera medición, y está corregido.
- Los botones tienen al menos 40 px de alto, y los principales, 50 px.
- La app respeta el ajuste del sistema para reducir el movimiento.

## 6. Qué está probado y qué no

**Probado en el navegador, a tamaño de teléfono:**
- Crear un alumno, registrar una clase y ver el historial.
- Pedir una guía y aceptar, editar o descartar propuestas.
- Que lo aceptado aparece en el registro siguiente.
- La copia de seguridad, incluida una copia de la versión anterior de la app.
- Los alumnos de ejemplo.
- Los modos claro y oscuro.

**Sin probar:**
- Un teléfono real, sobre todo la descarga de la copia en iPhone y la barra inferior con el gesto de inicio.
- Las profesoras usando la app.
- La IA real.

## 7. Pendiente para después de las entrevistas

- Persona y journey map. Se harán con lo que digan las profesoras; hacerlos ahora sería inventarlos.
- Confirmar los campos del registro y la forma de la guía.
- El enfoque pedagógico de cada profesora (Dalcroze, Orff, Kodály, Willems, Suzuki u otro).
- Actualizar el boceto v0 y el texto de la página del Caso 04 para que coincidan con la app.

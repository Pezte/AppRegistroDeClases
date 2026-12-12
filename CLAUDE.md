# CLAUDE.md: prototipo del Caso 04, app para profesores de música

## Qué es esto

Herramienta para profesores de música. Después de cada clase, la profesora registra qué vio el alumno, qué le costó y qué le resultó fácil. Con ese historial, una IA propone una guía: qué mejorar y cómo estructurar mejor la siguiente clase según las carencias y fortalezas del alumno. Principio de diseño: la IA propone, la profesora decide.

La IA es el centro de la app. El registro de clase existe para alimentarla.

Es el Caso 04 del portfolio de Learning Experience Design de Santiago Marulanda (santiagomarulanda.com). Santiago es diseñador, no programador: explica las decisiones en lenguaje llano y no des por sabida la jerga técnica.

## Fase actual

Prototipo anterior a las entrevistas. Las dos primeras usuarias son profesoras de música del entorno de Santiago. Trabajan en una empresa privada de clases de música. Todavía no hay datos de investigación, así que no inventes comportamientos de los profesores ni decidas el modelo pedagógico. Esto es un piloto con una muestra pequeña y cercana, no un producto.

Qué enseñan:

- Alumnos de 3 a 10 años, sobre todo. Todos son menores.
- Principalmente lenguaje musical y estimulación musical.
- En clases particulares: ukelele, guitarra, piano, saxofón y clarinete.

Etapas previstas del piloto:

1. Prueba de las profesoras sin alumnos reales.
2. Uso real con alumnos de clases particulares. Como todos son menores, antes hace falta el consentimiento de las familias y la aprobación de la empresa, porque los registros pasarán por la IA.
3. Más adelante, uso en un colegio, con el acuerdo del colegio y el consentimiento de las familias.

## Las tres partes de la app

### 1. Registro de clase (construido)

Elegir o crear un alumno con seudónimo, anotar la clase y guardar. Arriba del formulario aparece lo que la profesora aceptó de la última guía. Campos actuales, a confirmar en las entrevistas:

- Qué vio en la clase.
- Qué le costó.
- Qué le resultó fácil.
- Nota libre, opcional.

### 2. Guía de la IA (modo «Mago de Oz» construido; IA automática pendiente)

Decisión de Santiago: durante el piloto, sin coste de API. La suscripción de Claude de Santiago no cubre llamadas desde una app; la API se paga aparte. Por eso la guía funciona en modo «Mago de Oz» (`src/core/manual.ts`):

1. La profesora pulsa «Pedir una guía a la IA» y envía la petición (historial del alumno con seudónimo e instrucciones fijas) con el menú de compartir del teléfono.
2. Una persona (Santiago) la pega en Claude y devuelve la respuesta.
3. La profesora pega la respuesta y la app la convierte en propuestas.

La petición pasa por un chat y por Claude: hace falta el mismo consentimiento de las familias que con la IA automática. Cuando se conecte la IA automática, usar Opus 5.5 con esfuerzo bajo y la misma petición de `manual.ts`. El botón «Ver una guía de ejemplo, sin IA» sigue para enseñar la app.

Un apartado dentro de la ficha de cada alumno, no un chat. Hoy la guía la genera `src/core/guide.ts` con plantillas fijas que repiten lo anotado, y la interfaz avisa de que no es IA. Para conectar la IA solo hay que crear otro generador con la misma forma y activarlo en `src/core/repo.ts`. La IA lee el historial del alumno y propone:

- Qué mejorar, según lo que le cuesta.
- Cómo aprovechar lo que le resulta fácil.
- Cómo estructurar la siguiente clase.

La profesora acepta, edita o descarta cada propuesta. Qué forma exacta tiene la guía (una clase, varias semanas, una lista de ejercicios) se afinará con las profesoras.

### 3. Informe de final de curso para el colegio (futuro)

En el colegio, las profesoras pierden mucho tiempo rellenando a mano informes individuales de más de 50 alumnos por curso para la jefa de estudios. La idea es generar ese informe, una hoja de cálculo, a partir de lo registrado durante el curso. No se construye todavía. Antes hay que resolver esto:

1. La plantilla real del informe. Santiago la conseguirá.
2. Quién escribe la valoración. Juntar los datos del curso puede hacerse sin IA. Si el informe lleva notas o valoraciones, la IA no las pone: como mucho propone un borrador que la profesora revisa.
3. Nombres reales frente a seudónimos. El informe necesita nombres y la app usa seudónimos. La unión se haría al final, en el dispositivo de la profesora, nunca guardada dentro de la app.
4. Que lo que se registra en cada clase sirva para el informe. Cuando llegue la plantilla, revisa si el registro necesita algún campo más.

## Decisiones tomadas

- Web móvil instalable (PWA), no app nativa. Se probará en el teléfono de las profesoras.
- Separar la lógica y los datos de la interfaz, para poder pasar a una app nativa más adelante (por ejemplo con Capacitor) sin reescribirlo todo.
- Los registros viven en el teléfono de cada profesora (almacenamiento del navegador, IndexedDB).
- Copia de seguridad: la profesora puede exportar todos sus datos a un archivo e importarlos después.
- Ajustes tiene, además, una sección Privacidad (qué se guarda, dónde, qué sale del teléfono y que la copia no va protegida) y «Borrar todos los datos», con confirmación que dice cuánto se borra y ofrece descargar antes una copia. El texto de privacidad debe cambiar si cambia lo que sale del teléfono, por ejemplo al conectar la IA automática.
- Alumnos con seudónimo. Nada de datos personales: ni nombres reales, ni fotos, ni edades exactas.
- Sin chat con la IA. La IA da su guía en un apartado de la ficha del alumno.
- Acceso con contraseña solo para las dos profesoras, para que nadie más gaste en consultas a la IA. No hay registro abierto.
- En el portfolio la app se enseña con capturas o un vídeo, usando alumnos inventados. El botón de alumnos de ejemplo sirve para eso.
- El objetivo de registrar una clase en menos de un minuto es una meta de diseño. No se mide dentro de la app.
- Diseño visual «Estudio» (opción 1 de `diseno/opciones.html`): en claro, verde azulado con acentos (avatares de color, etiquetas ámbar para mejorar y verde para aprovechar); en oscuro, solo verde azulado y el resto en neutros. Letra Mulish (la del portfolio) guardada dentro de la app, barra de pestañas abajo (Alumnos, Calendario y Ajustes; la copia de seguridad va dentro de Ajustes; la pestaña activa lleva una pastilla detrás del icono), pentagrama con una nota por clase en la ficha, botón flotante, avisos de propuestas por revisar y ficha con selector Guía / Historial. El modo oscuro sigue la opción «Noche» pero sobre negro. La app sigue siempre el modo claro u oscuro del teléfono; Santiago lo confirmó. No añadir un selector propio sin preguntar. Toda pareja de texto cumple WCAG AA; los bordes de controles, 3:1.
- Detalles musicales: iconos propios (crescendo para reforzar, corchea para la próxima clase, metrónomo para el horario), metrónomo en la semana vacía y silencio de redonda en la ficha sin clases. En Alumnos y Calendario, figuras musicales infantiles (redondeadas, inclinadas, dos con cara, estrellitas) repartidas solo por el hueco libre bajo la lista: nunca detrás de un texto, y no se dibujan si el hueco mide menos de 200 px. En claro, colores pastel de los avatares; en oscuro, verde azulado. Santiago descartó un pentagrama de fondo en las cabeceras. Pendiente de las entrevistas: si a las profesoras les sobran las caras.
- Calendario (añadido a petición de Santiago; antes se llamaba Semana): cada alumno puede tener clases fijas semanales (día y hora), que se editan desde su ficha o con el botón «Añadir clase fija». La pestaña Calendario muestra la semana día a día, marca las clases ya apuntadas y ofrece «Apuntar» en las de hoy o días pasados (abre el registro con esa fecha). Al tocar una clase de la semana se abre su detalle: apuntarla, ver la ficha, y solo para esa semana moverla a otro día u hora, cancelarla o volver a su horario de siempre. Una clase ya apuntada no se puede mover ni cancelar. Pendiente de las entrevistas: duración de la clase, clases sueltas fuera del horario fijo y clases de grupo del colegio. Sin avisos ni notificaciones.
- Al tocar un alumno se abre su ficha. Desde la ficha, el botón flotante abre el registro de clase.

- La estructura de la app manda. El boceto v0 en gris de la página del Caso 04 (lista con avisos, registro con toques por área, propuesta, tarea por WhatsApp) es anterior y se actualizará en la web para que coincida con la app, no al revés.

## Pendiente de decidir

- Las fuentes de la IA. Solo pueden usarse textos de licencia abierta (por ejemplo Creative Commons), de dominio público, o material que aporte cada profesora. Que un texto sea gratis en internet no significa que se pueda usar. Citar no da permiso para meter un texto entero en la app. La lista de candidatas está en FUENTES.md. Casi todas son de uso no comercial, y el piloto con alumnos de pago probablemente cuenta como comercial.
- Qué enfoque pedagógico sigue cada profesora (Dalcroze, Orff, Kodály, Willems, Suzuki u otro). Se pregunta en las entrevistas; la app no lo elige.
- Si la primera versión de la IA funciona sin textos de referencia, con su conocimiento general. En ese caso no puede citar fuentes y la interfaz debe decirlo.
- Para hablar con la IA hace falta un pequeño servidor que guarde la clave de acceso y compruebe la contraseña. Propuesta: que ese servidor no guarde los registros, solo los pase a la IA y devuelva la guía.
- Dónde se publica. Si hay servidor, Netlify encaja mejor que GitHub Pages, porque GitHub Pages no puede ejecutar ese servidor.
- Las cuentas de Netlify y del servicio de IA las crea Santiago. La clave de la IA la introduce él en la configuración del servidor; nunca va dentro del código ni en el chat.

## Qué NO construir todavía

- El informe para el colegio.
- El modelo de áreas (instrumento, teoría, lenguaje musical): depende de cómo planifican las profesoras.
- Pagos, notificaciones y envío de mensajes a familias.

## Reglas de la IA

- Puede: proponer qué mejorar y cómo estructurar la siguiente clase, sugerir ejercicios y recordar aspectos olvidados.
- Siempre: explica en una línea por qué propone algo, cita título y apartado de la fuente sin copiar texto cuando la haya, y espera a que la profesora acepte, edite o descarte.
- Nunca: pone nota, decide sin la profesora, analiza audio, vídeo o emociones del alumno, ni escribe a una familia por su cuenta. Con niños pequeños la profesora anotará cosas como la atención o el ánimo; la IA puede tenerlas en cuenta para la clase, pero no saca conclusiones sobre el niño.
- Con alumnos menores de 14 años, el consentimiento lo dan las familias.

## Normas de escritura de la interfaz

- Todo en español, en tono llano y sin signos de exclamación.
- Las medidas, si aparecen, en centímetros.
- Gramática según Andrés Bello, no la RAE, cuando Santiago te pida corregir textos.
- Nombres de archivo descargables sin guiones bajos: con espacios o guiones.

## Cómo trabajar con Santiago

- Sé crítico por defecto: señala los problemas antes que las fortalezas y no valides solo para mantener fluida la conversación.
- Si una decisión depende de las entrevistas, dilo y no la tomes.
- Antes de añadir una función que no esté en este documento, pregunta.
- Al terminar cada tramo, cuenta en pocas líneas qué hiciste, qué queda sin probar y qué decisión necesitas de él.
- Explica poco a poco y en orden. Si la conversación se llena de reservas y opciones, resume qué hay, qué falta y qué necesitas de él.

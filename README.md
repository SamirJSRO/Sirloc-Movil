# SIRLOC · versión móvil

Misma lógica y datos de demostración que la versión web, rediseñada como app de celular.

## Cómo abrirlo
Abre `index.html` (con `styles.css` y `app.js` en la misma carpeta). En PC se ve como un teléfono de 412 dp con su propio scroll; en el celular ocupa toda la pantalla.
DNI de ejemplo: `40374767`.

## Cómo se comporta como app
- Pantalla de carga al abrir y pantalla de inicio de sesión (DNI con teclado numérico, contraseña con botón Mostrar/Ocultar, mensajes de error y "¿Olvidaste tu contraseña?"). Demostración: DNI `40374767` y cualquier contraseña de 6 o más caracteres.
- Menú desplegable (☰) solo para lo secundario: ayuda, acerca de, solicitar cancelación y cerrar sesión (ambas piden confirmación en una hoja inferior).
- Navegación inferior de 3 secciones (Inicio, Registrar, Consultar).
- Un solo botón de volver (←) y un solo botón principal fijo abajo en cada paso.
- Hoja inferior para confirmar o agregar, y mensaje con "Deshacer" al anular la inscripción.
- Feedback al tocar: efecto de presión, "Procesando…", aviso y vibración corta en celulares compatibles.
- Teclado en pantalla simulado en PC para todos los campos de texto: numérico (DNI, celular, horas) y de letras con ?123, mayúsculas y @ (contraseña, correo, formularios). También aparece dentro de las hojas inferiores. En un celular real se usa el teclado del sistema.
- Metadatos para "Agregar a la pantalla de inicio" (pantalla completa, color de barra).

## Checklist de la clase
- Botones, campos y teclas de 56 dp; filas de 72 dp; mínimo de 48 dp en todos los controles; 12 a 16 dp de separación.
- Frame de 412 dp, una columna y solo scroll vertical (sin desplazamiento horizontal).
- Texto de 16 px o más; márgenes seguros para cámara y barra de gestos.
- Patrones: navegación inferior, menú hamburguesa para lo secundario, hoja inferior, deshacer, formularios con teclado adecuado.

## Simulador SIRLOC VR
Pestaña "VR" de la navegación inferior (y tarjeta "Capacitación en realidad virtual" en Inicio). Es una demostración conceptual en 2D del flujo que tendría un futuro entorno 3D, en 4 etapas:
1. Ingreso al local de votación: instrucciones y controles.
2. Exploración del entorno 3D: escena panorámica de 360° con 4 puntos por identificar (mesa, espacio de votación, señalización y circulación).
3. Identificación de incidencias: una vía de acceso obstruida y 3 acciones posibles.
4. Evaluación y retroalimentación: resultado con explicación y botón "Reiniciar simulación".

Controles: arrastrar la escena, botones ◀ ▶ (giros de 30°), "Centrar", giroscopio (celular), visor VR en pantalla dividida con selección por mirada (1,5 s), teclado (flechas y Enter) y lista de botones como alternativa.
La hoja "Diseño inmersivo: principios y retos" explica el tipo de experiencia (VR 3DoF), 6 principios de diseño inmersivo y 4 retos de usabilidad 3D resueltos.

## Asistente SIRLOC (chatbot)
Botón flotante "Asistente" en Inicio, Consultar y Ayuda, y opción "Asistente SIRLOC" en el menú ☰.
- Chatbot con reglas (IA simulada, sin modelo de lenguaje): reconoce 13 temas (registro, documentos, estado, cancelación, horario, simulador VR, etc.) y calcula una confianza.
- Confianza alta: responde. Media: pide aclarar con opciones. Baja: lo dice y ofrece temas o hablar con una persona.
- Transparencia: se presenta como asistente automático y cada respuesta tiene "¿Por qué esta respuesta?" (tema, palabras reconocidas, confianza y fuente).
- Control del usuario: "Me sirvió / No me sirvió", "Reformular", "Hablar con una persona" y ninguna acción sin confirmación (la cancelación abre la hoja de confirmación y se puede deshacer).
- Voz opcional: botón "Voz" (dictado con revisión antes de enviar) y "Leer respuestas en voz alta", según el navegador y el permiso del micrófono.
- Se conecta con el registro, la consulta y el simulador VR mediante botones de acción.
- La hoja "Cómo funciona este asistente" explica la categoría (IA conversacional con voz), la justificación, el flujo (percibe, decide, actúa y explica), los principios de usabilidad aplicados y las tendencias futuras.

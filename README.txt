MealSnap Coach
================

MealSnap Coach es una aplicación web ligera que funciona como diario fotográfico de comidas. Está pensada para ejecutarse de forma local en tu dispositivo, sin subir información a servidores externos. Te permite capturar una foto de lo que comes, registrar automáticamente la hora, elegir el tipo de comida, agregar una nota y exportar todas tus comidas de un día en una sola imagen fácil de compartir.

## Funcionalidades principales

- **Agregar comida con foto**: Selecciona o toma una foto de tu comida, elige si es desayuno, comida, cena o snack, y agrega una nota opcional. La aplicación registra la fecha y la hora automáticamente.
- **Listado de comidas por día**: Todas las comidas guardadas se muestran agrupadas por fecha. Cada entrada incluye la imagen, el tipo de comida, la hora y la nota.
- **Exportar un día**: Selecciona una fecha y la aplicación genera un archivo PNG que combina todas las comidas de ese día con sus fotos y notas. Ideal para compartir con tu coach o nutricionista.
- **Datos locales**: Todo se guarda en el almacenamiento local de tu navegador (IndexedDB). Nada se envía a Internet a menos que tú exportes y compartas la imagen resultante.

## Instrucciones de uso

1. **Abrir la aplicación**: Descomprime este proyecto y abre el archivo `index.html` en tu navegador móvil o de escritorio (Safari, Chrome, etc.).
2. **Agregar comida**:
   - Toca “Elegir archivo” o “Tomar foto” y selecciona una imagen de tu comida.
   - Elige el tipo de comida en el menú desplegable.
   - Escribe una nota breve si lo deseas.
   - Pulsa “Guardar comida” para registrar la entrada.
3. **Visualizar comidas**: En la sección “Comidas registradas” verás todas tus comidas agrupadas por día.
4. **Exportar un día**:
   - Selecciona la fecha que deseas exportar con el selector de fecha.
   - Pulsa el botón “Exportar día”. Se descargará una imagen PNG con todas las comidas de esa fecha.

## Notas adicionales

- La aplicación está diseñada para usarse sin conexión a Internet. Puedes agregarla a tu pantalla de inicio si tu navegador lo permite, para que se vea y funcione como una aplicación nativa.
- Si deseas alojar esta aplicación en un servidor web (por ejemplo, GitHub Pages o Netlify), simplemente publica el contenido de la carpeta `MealSnapCoach` y abre `index.html` desde allí.

¡Disfruta de MealSnap Coach y buen provecho!
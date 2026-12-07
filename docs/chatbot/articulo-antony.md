# Campus Conversa: un chatbot para consultar y cambiar tareas en Firestore

**Autor:** Antony Piero Solorzano Zegarra  
**Proyecto desarrollado con:** Adriana Rafaela Laos Gonzáles

En una aplicación de tareas, consultar pendientes o cambiar el estado de una entrega suele requerir formularios y botones. Campus Conversa añade otra forma de hacerlo: escribir «muéstrame las tareas pendientes» o «completa la tarea 1». El mensaje se interpreta y la aplicación realiza la operación correspondiente sobre Cloud Firestore.

El prototipo se construyó como una página nueva del proyecto Campus Tareas. Reutiliza la base de datos y el despliegue automático, y conserva la aplicación anterior. El código del chatbot está en `public/chatbot/`.

## Qué tipo de chatbot se construyó

Se eligió un chatbot de dominio cerrado, basado en intenciones y reglas de interpretación en español. Su vocabulario se concentra en tareas y cursos. Reconoce consultas, altas, modificaciones y eliminaciones, además de respuestas de confirmación y cancelación.

El alcance es deliberado: no utiliza un modelo generativo ni comprende cualquier conversación. Cuando una petición no coincide con las operaciones admitidas, explica cómo reformularla. Por ejemplo, entiende «agrega una tarea Informe en Base de Datos», pero no responde preguntas generales sobre ese curso.

Esta decisión permite recorrer el flujo completo desde una frase hasta una escritura real sin contratar un servicio de inferencia ni entregar permisos administrativos al chat. Si una actividad exige específicamente un LLM, habría que ampliar esta implementación; el reconocimiento por reglas no debe presentarse como IA generativa.

## Separar el mensaje de la operación

El archivo `interpreter.js` convierte el mensaje en una intención estructurada. La frase «completa la tarea 1» produce una operación `update`, una referencia a la tarea y el cambio `{done: true}`. No se concatena texto del usuario para ejecutar SQL ni se acepta una ruta de base de datos escrita en el chat.

`app.js` recibe esa intención, localiza el documento y utiliza una operación permitida del SDK de Firestore. Para crear una tarea, guarda cuatro campos: título, curso, estado y fecha de creación. Para actualizarla, modifica únicamente título, curso o estado. Para eliminarla, utiliza el ID del documento elegido.

Las consultas se realizan sobre las tareas del usuario cargadas desde Firestore: se pueden listar todas, filtrar por estado o curso y contar coincidencias. El filtrado ocurre en el cliente; no se genera una consulta arbitraria contra toda la base de datos.

## Conversar también significa pedir lo que falta

No siempre llega una orden completa. Si se escribe «crea una tarea Informe», el bot pregunta el curso. La siguiente respuesta completa la creación. Si tampoco se indicó título, pregunta primero cómo se llama la tarea.

Para editar o eliminar se admite el número de la lista o el título. Dos tareas pueden llamarse «Informe» y pertenecer a cursos distintos. En ese caso, el bot muestra las coincidencias y pide usar el número; no elige una al azar.

Antes de borrar, pregunta si se confirma la eliminación. La confirmación conserva el ID del documento, de modo que un cambio en el orden de la lista no dirija la operación a otra tarea. También se puede escribir «cancelar».

## Persistencia y acceso

Los datos se guardan en `users/{uid}/tasks`. Firebase Authentication crea una sesión anónima y las reglas de Firestore comparan el UID autenticado con el propietario de la ruta. Las reglas limitan los campos, sus tipos y tamaños, y conservan la fecha de creación en las actualizaciones.

La instancia del chatbot se inicializa con el nombre `campus-conversa`, para mantener su sesión separada de la página original. La configuración de Firebase del cliente es pública; los controles de autorización están en las reglas, no en ocultar ese archivo.

Una sesión anónima tiene una limitación práctica: si se borran los datos del navegador se puede perder el acceso a las tareas. Este prototipo no incorpora recuperación de cuenta y no debe usarse para información sensible.

## Pruebas y despliegue

Las comprobaciones se ejecutan desde la raíz del repositorio:

```bash
npm run check
npm test
python3 -m http.server 8080 --directory public
```

El servidor local permite abrir `/chatbot/`. Las pruebas del intérprete revisan consultas con tildes, campos incompletos, filtros, conteos, cambios de estado, títulos ambiguos y límites de validación. Se mantienen las pruebas del modelo original.

GitHub Actions ejecuta las comprobaciones antes de empaquetar `public/` y publicar en GitHub Pages. El despliegue se activa con los cambios en `main`, por lo que la página del chatbot se distribuye con el mismo flujo automatizado del proyecto.

## Video de construcción y despliegue

[Ver la demostración pública en YouTube (3 min 40 s)](https://www.youtube.com/watch?v=uQzfITCcFD8). El recorrido muestra el proyecto, la interpretación de mensajes, las operaciones en Firestore y el despliegue automático.

## Aplicación y código

- [Probar Campus Conversa](https://antonys3010.github.io/campus-tareas-nosql/chatbot/)
- [Repositorio público](https://github.com/AntonyS3010/campus-tareas-nosql)
- [Código del chatbot](https://github.com/AntonyS3010/campus-tareas-nosql/tree/main/public/chatbot)
- [Documentación de la implementación](https://github.com/AntonyS3010/campus-tareas-nosql/tree/main/docs/chatbot)
- [Workflow de despliegue](https://github.com/AntonyS3010/campus-tareas-nosql/blob/main/.github/workflows/deploy.yml)

Referencias: [autenticación anónima de Firebase](https://firebase.google.com/docs/auth/web/anonymous-auth) y [escrituras en Firestore](https://firebase.google.com/docs/firestore/manage-data/add-data).

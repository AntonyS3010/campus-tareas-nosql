# Del mensaje al documento: decisiones para un chatbot conectado a Firestore

**Autora:** Adriana Rafaela Laos Gonzáles  
**Proyecto desarrollado con:** Antony Piero Solorzano Zegarra

*Artículo de Adriana Rafaela Laos Gonzáles, publicado desde la cuenta de Antony Piero Solorzano Zegarra, integrante del mismo equipo.*

«Elimina la tarea Informe» parece una instrucción sencilla. El problema aparece cuando hay dos informes, uno de Base de Datos y otro de Programación. Un chatbot que modifica registros necesita resolver esa ambigüedad antes de actuar. Esa fue una de las decisiones consideradas al construir Campus Conversa.

La aplicación permite consultar y administrar tareas en Cloud Firestore mediante frases en español. Se publicó como una página propia dentro de Campus Tareas y utiliza GitHub Actions para su despliegue en GitHub Pages.

## Acotar el lenguaje y las acciones

El chatbot se implementó con un intérprete por reglas e intenciones. Su dominio son las tareas académicas: crear, listar, contar, filtrar, modificar y eliminar. No es un asistente generativo ni intenta responder cualquier pregunta.

El mensaje se convierte en una intención estructurada y después se valida. Esto permite definir las operaciones disponibles de forma explícita. La frase «completa la tarea 1», por ejemplo, se resuelve como una actualización del estado, no como código proporcionado por el usuario.

El acceso a Firestore utiliza los métodos `addDoc`, `updateDoc` y `deleteDoc`. No se ejecuta texto como SQL ni se permite que una frase elija la colección de otro usuario. Las consultas muestran datos de la colección del usuario ya recibidos por el cliente.

## Resolver referencias sin adivinar

Cada tarea tiene un ID de Firestore y un número en la lista visible. El número facilita la conversación; el ID identifica el documento que debe modificarse. También se puede buscar una tarea por su título.

Si dos registros coinciden con el título, el bot enumera las alternativas y solicita el número. Si el número no existe, informa que no encontró esa tarea. La aplicación no interpreta una referencia desconocida como permiso para modificar varios documentos.

La eliminación tiene un paso adicional. El bot muestra título y curso, pide confirmación y conserva el ID de esa tarea. Responder «sí» elimina ese documento; responder «cancelar» lo conserva. Mientras hay una eliminación pendiente, otras frases no sustituyen silenciosamente su destino.

## Un diálogo cuando faltan datos

Crear una tarea exige título y curso. En lugar de exigir que ambas cosas aparezcan siempre en una sola frase, el chat puede preguntar por los datos que faltan. Al escribir «crea una tarea Informe», solicita el curso y utiliza la siguiente respuesta para completar el registro.

Ese estado conversacional es temporal. Se puede cancelar o empezar una intención nueva. El historial del chat tampoco sustituye a la base de datos: las tareas se almacenan en Firestore y la lista se actualiza mediante un listener. Al recargar, los registros deben seguir disponibles aunque la conversación comience de nuevo.

La interfaz informa si no puede conectarse o guardar. Una confirmación de éxito se muestra después de que la escritura se resuelve; no se anuncia que una tarea quedó guardada solamente porque el usuario envió un mensaje.

## Dónde se controla el acceso

La aplicación inicia una sesión anónima con Firebase Authentication. Cada usuario accede a la ruta `users/{uid}/tasks`, y las reglas de Firestore comprueban que el UID autenticado sea el propietario.

También se validan los campos del documento: título, curso, estado booleano y fecha de creación. La fecha no cambia al editar. Los límites del cliente ayudan a explicar errores, pero las reglas del servidor siguen siendo necesarias para rechazar una escritura no permitida.

Las respuestas y los títulos se incorporan a la página con `textContent`. De esa manera, el contenido de una tarea se trata como texto y no como HTML que el navegador deba ejecutar.

## Automatización y alcance de las pruebas

El repositorio público contiene la página, el intérprete, las pruebas y la configuración del despliegue. GitHub Actions comprueba la sintaxis y ejecuta los tests antes de empaquetar los archivos y publicarlos en GitHub Pages.

Las pruebas del intérprete incluyen consultas con tildes, filtros por curso y estado, conteos, cambios, ambigüedad y límites de campos. Estas pruebas sirven para verificar decisiones concretas; por sí solas no demuestran que cualquier frase vaya a ser comprendida.

El prototipo tiene límites claros: no ofrece lenguaje libre, operaciones masivas ni recuperación de una cuenta anónima. Si se eliminan los datos del navegador, se puede perder el acceso a las tareas. Para ampliar el lenguaje con un LLM habría que mantener la validación de acciones, el aislamiento por usuario y las confirmaciones, en lugar de conceder al modelo acceso irrestricto a la base de datos.

## Video de construcción y despliegue

[Ver la demostración pública en YouTube (3 min 40 s)](https://www.youtube.com/watch?v=uQzfITCcFD8). Incluye consultas, creación, edición, eliminación con confirmación y persistencia de las tareas.

## Enlaces

- [Aplicación pública](https://antonys3010.github.io/campus-tareas-nosql/chatbot/)
- [Repositorio público](https://github.com/AntonyS3010/campus-tareas-nosql)
- [Implementación y pruebas](https://github.com/AntonyS3010/campus-tareas-nosql/tree/main/docs/chatbot)
- [Automatización del despliegue](https://github.com/AntonyS3010/campus-tareas-nosql/blob/main/.github/workflows/deploy.yml)

Documentación consultada: [autenticación anónima](https://firebase.google.com/docs/auth/web/anonymous-auth) y [operaciones de escritura en Firestore](https://firebase.google.com/docs/firestore/manage-data/add-data).

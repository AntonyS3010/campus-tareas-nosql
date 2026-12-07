# Campus Conversa

Chatbot en español que consulta y manipula tareas persistidas en Cloud Firestore. Aplicación pública: https://antonys3010.github.io/campus-tareas-nosql/chatbot/

Integrantes: Antony Piero Solorzano Zegarra y Adriana Rafaela Laos Gonzáles.

## Implementación

La página nueva está en `public/chatbot/`. Reutiliza el proyecto Firebase y el despliegue de Campus Tareas, sin sustituir la aplicación anterior. Inicializa una instancia Firebase con nombre `campus-conversa` y autenticación anónima persistente propia. Cada usuario accede a `users/{uid}/tasks`. Los documentos contienen `title`, `course`, `done`, `createdAt` y su ID de Firestore.

El chatbot es de dominio cerrado y está basado en reglas e intenciones, no en un LLM. Reconoce variantes de consultas, altas, cambios y bajas en español. No pretende comprender cualquier frase: ante peticiones desconocidas muestra ayuda. No genera ni ejecuta consultas SQL. Los filtros se aplican al conjunto de tareas del usuario recibido desde Firestore.

`interpreter.js` separa la interpretación del acceso a datos; `app.js` coordina el diálogo y las operaciones del SDK. Las escrituras usan `addDoc`, `updateDoc` y `deleteDoc`. El diálogo pide título o curso cuando faltan, rechaza coincidencias ambiguas y solicita confirmación para eliminar. La confirmación conserva el ID exacto del documento. Los datos se muestran mediante `textContent`.

## Ejemplos

- Agrega una tarea Preparar exposición en Sistemas Operativos
- Crea una tarea Informe (el bot pregunta el curso)
- Muéstrame las tareas pendientes
- Muestra las tareas del curso Base de Datos
- ¿Cuántas tareas completadas tengo?
- Completa la tarea 1
- Marca la tarea 1 como pendiente
- Cambia el nombre de la tarea 1 a Informe final
- Cambia el curso de la tarea 1 a Calidad
- Elimina la tarea 1; luego Sí o Cancelar

Para operar sobre un título se puede reemplazar el número por el nombre. Cuando hay varios iguales, se exige el número. Los números corresponden a la lista visible, no son IDs persistentes.

## Ejecutar y publicar

Requiere Node.js 22 para las comprobaciones y un servidor de archivos estáticos para la app. Desde la raíz:

```bash
npm run check
npm test
python3 -m http.server 8080 --directory public
```

Abrir `http://localhost:8080/chatbot/`. Se necesita Internet para Firebase y el SDK. El archivo `public/firebase-config.json` contiene la configuración pública del cliente. La autorización depende de `firestore.rules`, no del secreto de esa configuración. Un entorno Firebase distinto debe habilitar autenticación anónima y desplegar esas reglas.

El workflow `.github/workflows/deploy.yml` comprueba sintaxis y pruebas, empaqueta `public/` y publica en GitHub Pages al recibir cambios en `main`. No se requiere desplegar a mano cada modificación.

## Alcance y límites

El prototipo maneja tareas y cursos, con consultas por estado/curso y conteo. No ofrece conversación general, lenguaje arbitrario, acceso administrativo ni operaciones masivas. No incluye recuperación de cuenta: al borrar los datos del navegador se puede perder el acceso a una sesión anónima. No ingresar datos sensibles. El prototipo depende de las cuotas y disponibilidad de Firebase y GitHub Pages.

## Pruebas

`chatbot.test.js` verifica creación con campos incompletos, consultas con tildes, filtros, conteos, cambios, selección estable por ID, ambigüedad, límites y rechazo de instrucciones fuera del dominio. Se conservan también las pruebas del modelo original.

Documentación: https://firebase.google.com/docs/auth/web/anonymous-auth y https://firebase.google.com/docs/firestore/manage-data/add-data

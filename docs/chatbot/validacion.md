# Validación de Campus Conversa

Fecha: 6 de diciembre de 2026 (Perú).

- Pull request: https://github.com/AntonyS3010/campus-tareas-nosql/pull/2
- Commit desplegado: 0a9affa1b02603ffa7465201255ace29dbac2093
- CI del pull request: https://github.com/AntonyS3010/campus-tareas-nosql/actions/runs/47741642873
- Despliegue automático: https://github.com/AntonyS3010/campus-tareas-nosql/actions/runs/47741822477
- Los trabajos check, package y deploy finalizaron correctamente.
- Sintaxis comprobada y ocho pruebas aprobadas: seis del chatbot y dos del modelo original.

## Prueba en la aplicación pública

Se verificó desde la interfaz, contra Cloud Firestore:

1. Crear «Preparar exposición» para Sistemas Operativos mediante una frase.
2. Consultar tareas pendientes y observar el registro creado.
3. Completar la tarea y verificar su estado en la lista.
4. Cambiar el título a «Revisar exposición».
5. Recargar y comprobar que el título y el estado persistieron.
6. Solicitar eliminar y cancelar; el registro permaneció.
7. Solicitar eliminar de nuevo y confirmar; el registro desapareció.
8. Crear «Informe de práctica» sin curso; el bot preguntó el curso y guardó la tarea tras responder «Base de Datos».

El historial del chat es temporal; los registros están persistidos en Firestore. La sesión usa autenticación anónima. Las pruebas no certifican comprensión de cualquier frase ni sustituyen pruebas de carga o una auditoría de seguridad.

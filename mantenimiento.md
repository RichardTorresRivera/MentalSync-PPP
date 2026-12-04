5. Aplicación del Tema (Caso Práctico / Demostración)
Propuesta de implementación práctica: Tomar una arquitectura ligera basada en servicios (por ejemplo, una API REST en Node.js/Express con un frontend en React y base de datos PostgreSQL, todo contenerizado con Docker y un gateway en Nginx) y demostrar en vivo 3 escenarios de mantenimiento moderno:
Mantenimiento Correctivo Reactivo/Proactivo (Observabilidad):
Integrar una herramienta de monitoreo de errores (como Sentry) en el backend/frontend.
Provocar un error controlado en producción (ej. una excepción no manejada o fallo de consulta).
Mostrar cómo la plataforma captura el stack trace, el contexto del usuario y alerta al equipo al instante sin que el usuario tenga que enviar un ticket de soporte.
Mantenimiento Perfectivo/Correctivo sin Caída (Zero-Downtime):
Aplicar la corrección del bug o una mejora en el código.
Ejecutar una actualización de los contenedores (simulando un despliegue Rolling Update o Blue-Green detrás del proxy inverso Nginx) demostrando que las peticiones siguen respondiendo sin interrupción del servicio.
Mantenimiento Adaptativo / Preventivo Automatizado:
Mostrar cómo actualizar la versión del entorno de ejecución (ej. cambiar la imagen base de Node en el Dockerfile o aplicar un parche de seguridad) y validarlo mediante pruebas automatizadas en un flujo de GitHub Actions antes de pasar a producción.

# Arquitectura de Temple

Temple comienza como una aplicación web estática en español de México. El primer objetivo es cerrar el ciclo de planificar, entrenar, registrar y revisar en el mismo dispositivo. Este documento define los límites de la implementación inicial y los requisitos de sus extensiones.

## Organización del código

| Capa | Responsabilidad |
| --- | --- |
| Interfaz | Onboarding, semana, entrenamiento activo, historial y bienestar. El DOM refleja el estado persistido y permite editar valores antes de confirmar. |
| Dominio | Generar semanas, elegir ejercicios según equipo y disponibilidad, calcular estadísticas y producir propuestas a partir del rendimiento. Las funciones reciben datos explícitos y se prueban sin navegador. |
| Catálogo | Ejercicios con identificadores estables, patrón, equipo, dificultad e instrucciones. Los videos se referencian con fuente e idioma cuando están verificados. El texto del ejercicio está disponible con los recursos locales. |
| Persistencia | Leer y escribir estado de producto en almacenamiento del navegador con un esquema versionado. La interfaz delega la validación, migración y gestión de errores a esta capa. |
| Entrada | HTML, estilos y módulos ES junto a sus recursos estáticos. La aplicación se sirve por HTTP o HTTPS y ejecuta su lógica en el dispositivo. |

La versión inicial puede empaquetar los recursos con Android, donde la aplicación maneja su origen local desde WebView. En web, la disponibilidad después de recargar en modo avión requiere precargar los recursos estáticos con un service worker y verificar su ciclo de actualización. Guardar datos en el navegador cubre la persistencia del registro.

## Datos locales

El estado se guarda bajo un esquema versionado. Cada versión valida la estructura de sus datos y define su ruta de migración antes de escribir. Si la escritura falla por cuota, permisos u otro error, la interfaz conserva el último valor confirmado e indica que la operación requiere reintento.

| Entidad | Datos y vínculos |
| --- | --- |
| Perfil | Experiencia, objetivos, días, tiempo disponible, equipo y preferencias. Edad, estatura, peso y limitaciones se piden según el módulo. El perfil de prueba es optativo. |
| Plan y semana | Reglas de nivel y disponibilidad, fecha de referencia y sesiones identificadas. Una sesión planificada lleva objetivo, ejercicios, rangos, descansos y duración, y puede cambiar de fecha manteniendo su identificador. |
| Sesión activa | Una copia de la prescripción vigente, hora de inicio y series parciales. Guarda el avance durante la captura para permitir reanudarla al volver a abrir el mismo origen. |
| Sesión finalizada | Fecha local, duración conocida y series efectivamente registradas. Su identidad se conserva al editar el registro histórico. El cierre usa el mismo identificador al reintentarse para evitar duplicados. |
| Serie | Ejercicio y variante, tipo, carga y unidad cuando corresponda, repeticiones o duración, esfuerzo y técnica opcionales. La carga del equipo usa una convención explícita, como peso total o por mancuerna. |
| Bienestar | Entradas independientes fechadas de cardio, peso, medidas, nutrición y agua. Cada dato conserva su unidad y origen. El peso de referencia del perfil se distingue de una medición guardada. |

Para el almacenamiento inicial, se puede persistir el log y el borrador en un único estado para que el cierre retire el borrador y agregue el registro en la misma escritura. La exportación y el borrado deben ser acciones explícitas. Antes de permitir el registro concurrente en varias pestañas, la aplicación debe detectar cambios de revisión y recuperar el estado más reciente. IndexedDB ofrece transacciones si se necesita concurrencia de escritura, un historial mayor o una cola para sincronizar.

## Flujo de entrenamiento

1. El generador parte del nivel, el tiempo por sesión, los días disponibles, el equipo y las exclusiones. Selecciona movimientos compatibles, compone la semana y propone preparación y vuelta a la calma. La misma entrada produce un plan reproducible.
2. La persona inicia una sesión desde el calendario. El borrador guarda la receta efectiva, incluido cualquier ejercicio sustituido, y conserva las series previas cuando cambia la agenda.
3. Al registrar una serie, el descanso se puede calcular desde su hora de vencimiento. Así puede recuperarse el tiempo restante al regresar a la aplicación. Las notificaciones fuera de la pantalla requieren soporte de la plataforma y permiso.
4. Al finalizar, se guarda el registro y se calculan las métricas a partir de las series de trabajo válidas. Kilogramos por repeticiones se utiliza para volumen de carga. Las series de tiempo y las de peso corporal requieren comparaciones por su propia unidad.
5. La semana de revisión distingue sesiones realizadas, previstas, omitidas y reprogramadas. El descanso programado queda fuera del denominador de adherencia. El siguiente cambio de nivel, frecuencia o carga se presenta como propuesta con justificación.

La planificación trabaja con cinco niveles, del principiante absoluto al experto. La disponibilidad limita la frecuencia y la respuesta de cada persona determina cuándo conviene revisar el nivel. Las señales son técnica, adherencia, rendimiento y recuperación. El motor conserva la exigencia cuando le faltan datos decisivos y solicita confirmación antes de aumentar. Una molestia reportada bloquea la sugerencia de aumento para el ejercicio afectado. La detección de criterios y los valores de partida se describen en la metodología de entrenamiento.

## Pruebas de aceptación

- Generar semanas para disponibilidades diferentes y excluir ejercicios que requieran equipo ausente o estén marcados para evitarse.
- Guardar una serie, recargar, reanudar y cerrar una misma sesión. Reintentar el cierre y comprobar que el historial contiene una sola entrada.
- Editar una serie finalizada y recalcular volumen y récords con los valores corregidos.
- Reprogramar una sesión sin alterar los registros finalizados y comprobar la adherencia con días de descanso.
- Probar que una sugerencia usa sesiones comparables y se mantiene pendiente cuando falta información o existe una señal de dolor.
- Verificar que los registros de bienestar persisten con la fecha y la unidad elegidas.

## Evolución de servicios

| Etapa | Trabajo necesario antes de activarla |
| --- | --- |
| API y cuentas | Autenticación, autorización por propietario en cada operación, validación de entradas, sesiones revocables y migraciones. La API publica versiones de esquema y admite operaciones idempotentes para cierres y ediciones. |
| Sincronización | Cola local, revisiones del servidor y resolución explícita de conflictos. Cuando dos dispositivos editan una serie, se preservan las dos versiones hasta que puedan resolverse. Reintentos usan identificadores estables. |
| Fotos privadas | Adjuntos fuera del historial JSON, autorización por propietario, cifrado, eliminación y exportación verificables. La sincronización exige una elección expresa del usuario. Las fotos quedan fuera del contexto enviado a funciones de IA. |
| Biblioteca y nutrición de México | Fuentes y fechas de verificación de cada recurso, unidades y porciones editables, y procedencia de los datos. Agregar alimentos sin ficha verificada como entradas manuales identificables. |
| Entrenador contextual | Empezar con respuestas deterministas sobre la sesión, el historial y el plan. Para incorporar un modelo, limitar sus herramientas a cálculos y consultas autorizadas, aplicar minimización de datos y evaluar respuestas frente a registros reales. Las modificaciones del plan siguen el flujo de propuesta y confirmación. |

# V40: asistencia e inventario compartido

## Comportamiento

- Antes de un reporte se revisan todos los días del período y se confirma la totalidad de entradas y salidas. Las checadas incompletas requieren corregir los horarios reales.
- Semana fija de lunes a domingo: Sofía, 3 días / $750 / $250 diarios; Tania, 4 días / $1,050 / $262.50 diarios. Se preservan las vigencias de los sueldos anteriores.
- Días sin checadas se clasifican explícitamente: descanso, feriado, falta injustificada o situación médica. No se infiere una falta de la falta de checada. Deben identificarse al menos los días de la jornada base.
- Feriado: sin descuento. Falta injustificada: descuento diario. Día extra: importe diario adicional. Los casos con ausencias o días extra requieren aprobación en Administrador → Horas y pagos → Asistencia y días de trabajo.
- La falta médica exige PDF/JPG/PNG/WebP, hasta 2 MB; queda sin descuento después de aprobarla. El archivo se almacena en fragmentos privados de Firestore (sin Storage ni facturación). Sólo la identidad del reloj que lo adjuntó y los administradores pueden consultarlo. Supervisión comercial no accede a estos archivos.
- La revisión queda vinculada al reporte por huella de checadas. Si los horarios cambian antes de aprobar, se solicita corrección y nueva revisión. Un reporte ya generado conserva sus horarios y vuelve a comprobarlos al liquidarse.
- También se admiten semanas fijas con cero horas cuando sus días están clasificados y aprobados. No se inventan entradas para pagar feriados o ausencias justificadas.
- Fábrica y repartidor muestran un único inventario. No se carga, saca ni regresa caja. Los retiros personales ya descontados se conservan como deuda o piezas personales para evitar descontarlos de nuevo.

## Publicación

1. Publicar los archivos V40, incluidos nuevos attendance-model.js, attendance.js, admin-attendance.js y attendance.css y el service worker.
2. Publicar firestore.rules. Los reportes locales anteriores al corte V40 se pueden reenviar; las selecciones nuevas requieren revisión de asistencia.
3. En Administrador → Inventarios pulsar **Unificar fábrica y caja**, una sola vez. La transacción lee el saldo actual, suma fábrica + caja + legado por sabor, deja sólo fábrica como saldo compartido y crea inventoryEvents/unified-v40 con antes/después. Reintentar no vuelve a sumar. No se fija un conteo físico ni se modifica el historial.
4. Actualizar los dispositivos. Clientes anteriores que intenten volver a separar caja serán rechazados por las reglas; sus capturas se conservan pendientes para enviarse con la versión nueva.

## Compatibilidad

Se conservan los folios, revisiones y cortes de conteo anteriores. Una captura incluida en conteo no descuenta otra vez; una edición aplica sólo la diferencia. Los antiguos traslados pendientes pasan a ser eventos sin cambio de existencias. No se agregan funciones de pago ni facturación.

# V41 · asistencia visible antes del reporte

En Darkita → Horas y pagos aparece **Revisar asistencia / registrar falta**. También está al inicio de la selección del reporte, antes de las horas y descuentos. Se puede registrar la asistencia sin crear un reporte ni apartar sus horas.

Selecciona el período y clasifica cada día. Una falta injustificada descuenta $250 para Sofía o $262.50 para Tania. Los feriados no descuentan. La situación médica requiere justificante y aprobación administrativa. Ausencias y días extra se envían a Administrador → Horas y pagos → Asistencia y días de trabajo; tras aprobar, la Darkita vuelve a revisar y genera su reporte. Las checadas incompletas requieren corrección antes de confirmar.

El mensaje muestra el período confirmado, descuento por faltas y pago por días extra. Cambiar fechas solicita revisar el nuevo período. Cerrar la revisión permite abrirla nuevamente. Se conserva la validación final y la revisión aprobada se reutiliza sin duplicarla. Esta actualización no cambia importes de sueldo, reglas de Firebase ni reportes anteriores.

Validación: sintaxis JavaScript y prueba de integración de la interfaz con DOM y Firebase simulado: acceso directo, cierre y reapertura, confirmación obligatoria, falta registrada sin generar reporte, aprobación pendiente, reutilización tras aprobar, descuentos de ambas personas, feriado, día extra, justificante obligatorio y checadas incompletas. No se probó contra datos de producción.

---

# V39 · Confirmación de ventas del dispositivo y Firebase

Mi día permite comprobar y sincronizar las visitas de cada fecha con sus folios originales. Un registro rechazado ya no bloquea el envío de los posteriores. Se conservan los errores pendientes y las versiones más recientes del servidor. Sin cambios de inventario ni reglas. Ver LEEME-V39.txt.

# V38 · Supervisión comercial más sencilla

Panel de Ana Rosa con histórico comercial, última actividad, ocho semanas de resultados y promedio de cuatro semanas previas. Metas y apoyo primero; herramientas avanzadas plegadas. La sesión Google se conserva al cambiar de perfil; los permisos de Firebase siguen verificándose. Sin cambios de reglas ni facturación. Ver LEEME-V38.txt.

# V37 · Sueldos, devoluciones e inventario

Sofía $750 desde 2026-11-30; Tania $1,050. Descuentos con vigencia y corrección auditada. Retiros de caja/fábrica, devoluciones por sabor y regreso de ruta que conserva la caja. Ver LEEME-V37.txt.

# V36 · Perfiles y coach comercial

Administrador abre Juan Pablo y Ana Rosa. Panel semanal comercial, mensajes confirmados y avance compacto de ruta. IA pendiente de App Check Enterprise; configuración pública desactivada hasta verificar una respuesta real. Sin facturación. Ver LEEME-V36.txt.

# Darkisistema V35 · compatible con Spark

Incluye supervisión de Ana Rosa con Google, planes y notas, cuenta de bodega, crédito y consignación, galletas a $25 y gratificaciones por feriado. No requiere Cloud Functions ni activar facturación.

Publicación y permisos: [ACTIVAR-V35.md](ACTIVAR-V35.md). Conserva datos locales y folios pendientes al actualizar.


# Darkisistema V33 · captura automática en Repartidor

## Qué cambia

- En Registrar visita ya no se capturan vendidos totales ni subtotales de minis, Protein o galletas. Se escriben únicamente las cantidades físicas en Dejados y Retirados.
- El cobro se calcula por producto con su precio vigente: brownie $25, Protein $35 y Mini brownie $15. Se conservan precios manuales por cliente y fechas anteriores.
- Los cambios sin cobro se emparejan primero con el mismo producto, después con su categoría y con el precio más próximo. Si una devolución se repone con un producto distinto, abre Ver cambios sin cobro y elige Reponer con para cambiar la asignación. No es necesario en una venta normal.
- Se muestran los precios por pieza junto a cada producto y un desglose automático del cobro. Modificar precios de esta visita queda como opción secundaria.
- Mini brownie es la etiqueta visible de la única variedad nueva de mini. Se conserva la clave interna Mini clásico para no romper historiales ni inventario. No se crean otros sabores de mini.
- También se puede registrar sólo un retiro, sin reponer ni cobrar piezas. Los retirados de tienda no vuelven al inventario vendible.
- El inventario sigue descontando todos los dejados, incluidos los reemplazos; el ingreso incluye únicamente las piezas cobradas. Editar una visita conserva su identificador y ajusta la misma fuente.
- El asistente de surtido y la calculadora de cambio usan el mismo cálculo automático.

## Ejemplos

| Captura | Cobro |
|---|---:|
| 1 Protein en Dejados | $35 |
| 1 Mini brownie en Dejados | $15 |
| 2 clásicos + 1 Protein + 1 mini, sin retirados | $100 |
| 3 intensos dejados y 1 intenso retirado | $50 |
| 1 clásico retirado, sin dejados | $0 |

La comisión del mini no cambia en esta actualización: precio público $15, para Darkis $12, comisión $3. El cambio solicitado afecta la captura y la etiqueta, no la política de comisiones.

## Instalar

Sustituye los 99 archivos de la raíz del repositorio con el contenido del ZIP. No borres los datos del navegador ni recaptures ventas pendientes. Cuando termine GitHub Pages, cierra y vuelve a abrir la aplicación y comprueba V33. Las reglas Firestore son idénticas a las de V32; si ya las publicaste, no hay que volver a cambiarlas. Si vienes de una versión anterior, publica las incluidas en el paquete.

## Verificación

Probado en navegador móvil: capturar un Protein en un solo campo, cobrar minis y pedidos mixtos, descontar cambios, reasignar una reposición, modificar precios opcionalmente, calcular efectivo, guardar, editar y conservar la salida de inventario. Pruebas del modelo verifican enteros, precios por cliente y conservación de piezas. Se mantienen las pruebas de nómina, producción, precios e históricos de V32.

---

# Darkisistema V32

Actualización del 11 de noviembre de 2026. Conserva los turnos abiertos, los datos del navegador y las colas pendientes. No crea ni corrige existencias físicas inventadas.

## Instalar

1. Publica `firestore.rules` de este paquete en Firestore Database → Reglas.
2. Descomprime el ZIP y sustituye los 99 archivos de la raíz del repositorio CRM. No subas el ZIP cerrado.
3. Cuando GitHub Pages termine, cierra y vuelve a abrir la app en todos los dispositivos. Avisos debe decir v32. No borres almacenamiento ni vuelvas a capturar ventas ya guardadas.
4. Publicar las reglas antes de los archivos está contemplado: se siguen aceptando los vectores anteriores de 7 y 12 productos. Después de registrar Protein o hacer un conteo con V32, usa V32 en todos los teléfonos para conservar los 13 índices de inventario.

## Cambios

- La alerta de caducidad usa la entrega más reciente. Una reposición sin fecha de caducidad nueva deja de mostrar la fecha vencida de la entrega anterior. Una revisión sin piezas dejadas no renueva la caducidad. No se inventa una vida útil.
- Protein brownie: costo $22.42, negocio $35, para Darkis $31. Conserva la comisión actual de $4 por brownie. Está en ventas, pedidos, inventario, producción por charolas y catálogo de administrador.
- Minis nuevos: únicamente Mini clásico, $15. Empacar 2 minis consume 1 brownie clásico; la charola sigue rindiendo 20 brownies completos. Los índices y existencias de minis de sabores anteriores se conservan como históricos; no se convierten en clásicos ni se borran.
- Farmacia Tepa: precio general de $25 desde el 11 de noviembre de 2026, para Darkis $21. Las ventas anteriores conservan su precio; un acuerdo manual con vigencia posterior puede cambiarlo.
- Tania conserva $1,050 brutos fijos de lunes a domingo desde el 9 de noviembre. Sus horas muestran el importe efectivo por hora y no cambian el sueldo fijo.
- Sammy: saldo anterior de $3,486. Darkita → perfil de Sammy → Darkis te debe → Registrar abono. Administrador → Horas y pagos muestra el mismo saldo. Efectivo reduce la deuda y se refleja como gasto de sueldo; brownies a $21 por pieza reducen deuda y fábrica en la misma transacción. Los cinco sabores de brownie clásico están disponibles para estos abonos. Protein no se entrega a $21, porque su costo supera ese precio. Cada comprobante es inmutable, no se aplica dos veces y no liquida otra nómina.

## Acceso de pandurojp@gmail.com

Esta descarga prepara el acceso; todavía no modifica tu Firebase en vivo. Después de instalar reglas y archivos, entra una vez con tu cuenta administradora actual y espera la conexión a Firebase. Se crea una invitación para `pandurojp@gmail.com`. Esa persona debe abrir Administrador con su cuenta de Google verificada y recibir el rol en Firebase. No requiere compartir PIN ni usar la sesión de otra persona. Una invitación consumida no vuelve a activar un acceso revocado. Puede revisarse en Administrar accesos cuando ya fue aceptada.

## Inventario: qué estaba causando diferencias

La revisión del código encontró tres riesgos concretos:

- La venta y la salida de inventario se enviaban por separado. Una venta podía estar visible aunque la salida quedara pendiente en el dispositivo.
- En Darkita, el origen inicial era piezas retiradas previamente. Esa selección no debe volver a descontar fábrica, pero podía utilizarse sin un retiro confirmado. Ahora el origen inicial es fábrica y las ventas personales exigen piezas retiradas disponibles.
- La captura manual de ingresos en administrador no creaba una salida. Ahora permite elegir fábrica, caja o sólo ingreso ya registrado. Los productos que no pertenecen al inventario de brownies/galletas conservan su captura financiera sin descontar brownies.

No se ha podido comprobar cuáles afectaron tu saldo real: este paquete no contiene una lectura autenticada de tus ventas actuales ni un conteo físico. La revisión incluida permite hacerlo con tu Firebase.

## Corregir una vez y mantener el saldo

1. En Repartidor → En caja → Revisar ventas y descuentos de inventario → Comprobar con Firebase. En Administrador → Inventarios está la misma revisión, incluyendo producción. Muestra capturas revisadas, descuentos confirmados, pendientes y capturas incluidas en un conteo físico.
2. Abre Darkita en cada teléfono con movimientos pendientes y deja que termine de enviarlos. No vuelvas a registrar una venta para intentar descontarla. El error de cada movimiento pendiente ahora se muestra por separado, con producto y cantidades si no alcanza inventario.
3. Cuenta físicamente cada producto por separado en fábrica y en caja. Usa Movimientos y ajustes → Corregir inventario, elige el lugar y escribe las cantidades reales completas y el motivo. Haz los dos conteos cerca del mismo momento, sin otras capturas durante el conteo. El ajuste conserva antes/después, persona, fecha y motivo.
4. Un conteo incluye las capturas anteriores de ese lugar. Una captura atrasada se vincula a su fuente sin volver a modificar el saldo que ya contaste. Los reintentos usan el mismo comprobante; las ediciones calculan diferencias. Fábrica y caja tienen referencias de conteo independientes.
5. Antes de salir: cargar a caja traslada, no produce; confirmar Salir sólo marca la caja en ruta. Al registrar una visita se descuentan todos los dejados, incluidos los reemplazos, no sólo los cobrados. Los retirados de tienda no vuelven automáticamente al inventario vendible.
6. Al regresar: envía las ventas antes de confirmar Regresar. El sobrante de caja vuelve a fábrica. Una venta atrasada que pertenece a una caja ya regresada puede descontarse de fábrica, donde quedó ese sobrante, en lugar de atascarse contra una caja vacía.
7. Una sola persona registra cada hornada. Decoración no debe repetir las charolas ya horneadas. Si sólo empacas minis, deja producción en cero; el empacado convierte clásicos a minis. Toda merma, seminario, basura, retiro personal o abono en brownies tiene que registrarse.

No se marca una venta como salida confirmada hasta que su fuente existe en Firebase. Después del conteo, la revisión al conectar recupera capturas posteriores con salida faltante. Las importaciones históricas sin control de inventario se conservan y no se descuentan retroactivamente.

## Validación realizada

Probado en navegador móvil y escritorio, y con el emulador real de reglas Firestore: ventas y producción de Protein, mezcla de productos, migración 7/12/13, reintentos y ediciones, conteos por ubicación, sincronización atrasada, abonos de Sammy, límites de saldo y permisos de la invitación. También pasan las pruebas de sueldo fijo de Tania, nómina anterior y resumen de 15 días.

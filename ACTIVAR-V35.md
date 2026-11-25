# Activar Darkisistema V35 en Spark

Esta actualización reemplaza la dependencia de Cloud Functions de V34. No requiere Blaze, tarjeta ni secretos de servidor. Usa Google Authentication y transacciones de Firestore, sujetas a las cuotas gratuitas de Spark.

## Publicación

1. Publicar `firestore.rules` en el proyecto `darkis-brownies` antes de los archivos.
2. Subir los archivos de la actualización a la raíz de `alejandropandurorivera-glitch/CRM`. Conservar los archivos no incluidos.
3. Esperar a GitHub Pages y comprobar **v35** en Avisos e instalación. No borrar almacenamiento ni recapturar movimientos pendientes.

## Ana Rosa

Inicio → Ana Rosa · Supervisión → Continuar con Google. La primera vez, pulsa Solicitar acceso. Un administrador autoriza esa cuenta en Cuenta Google y permisos → Administrar accesos → Ana Rosa · Supervisión. No se asigna un correo ni se autoriza una cuenta sin verificar quién la usa.

El permiso de supervisión permite planes, metas, clientes, notas y cuenta de bodega. No da acceso a horarios, nómina ni finanzas privadas. La sesión puede cerrarse en Salir y el acceso puede revocarse desde Administrador.

## Movimientos y límites

Los movimientos usan transacciones, comprobantes inmutables y el mismo folio al reintentar. Un abono de Repartidor se aplica a una nota; Administrador hasta diez. Se puede dividir un grupo mayor en varios abonos con sus referencias correspondientes. Las notas previas que ya tengan eventos de otro backend requieren que Administrador confirme primero su saldo.

Darkita confirma reportes que caben en el límite de lecturas atómicas de Firestore: turnos + descuentos + devoluciones + semana fija + dos por feriado, hasta ocho. Los reportes mayores se pagan completos desde Administrador. Los suplementos por reportes ya pagados conservan importe adicional y cero horas.

## Cuenta de la bodega

En **Supervisión y bodega → Cuenta de bodega**, registra una sola vez el saldo real confirmado de la misma cuenta del socio. No se incorpora automáticamente un importe histórico incierto como deuda actual.

Después registra cargos, abonos y correcciones. Cada corrección exige motivo. El historial conserva el saldo anterior, el nuevo, fecha y persona. Los movimientos confirmados no se borran ni se sustituyen silenciosamente; una corrección genera otro movimiento.

## Notas, crédito y consignación

Repartidor → Registrar visita → Forma de cobro y cuenta del cliente. Las Farmacias Tepa y Centro Médico Alteño usan crédito como modalidad inicial en visitas nuevas. Una visita histórica conserva su modalidad original al editarla.

En Administrador → Crédito y consignación:

1. Selecciona una o varias notas del mismo cliente y registra el folio de la factura **ya emitida**.
2. Registra el depósito, transferencia o abono y su referencia. Se aplica a sus notas sin generar otra venta.
3. Cuando se haya emitido el complemento de pago, registra el folio para cerrar ese pago. Una nota queda finalizada cuando completa su seguimiento.

Darkis no timbra facturas ni complementos en esta versión. Es el control administrativo de los documentos que emitas en tu sistema de facturación.

En consignación captura la existencia inicial si no hay historial, con su motivo, y lo vendido por sabor. La aplicación distingue piezas ya pagadas de las que siguen a consignación. Selecciona cobrar sólo lo vendido o dejarlo al corriente; los abonos al saldo de notas anteriores se registran por separado para no cobrarlos dos veces.

## Otorgar un feriado

En **Administrador → Horas y pagos**, busca el reporte y pulsa **Otorgar feriado**. Indica fecha, motivo y elige:

- Un importe en dinero.
- Horas de referencia y tarifa por hora, que calculan el importe extra.

Las horas de referencia no alteran los horarios ni las horas efectivamente trabajadas. Si el reporte está pendiente, recibe el concepto adicional. Si ya fue pagado, permanece intacto y se crea un saldo adicional pendiente vinculado al original. El extra se ve en Darkita y en la imagen del reporte. Un reintento conserva el folio para evitar repetir la gratificación o el pago.

## Confirmación y diagnóstico

Espera la confirmación de Firebase. Los intentos locales que no se hayan confirmado no sustituyen comprobantes del servidor. Si una operación muestra error, reintenta su mismo folio en lugar de capturar otra. Los comprobantes comerciales rechazados permiten revisar el error, reintentar o quitar sólo el intento local.


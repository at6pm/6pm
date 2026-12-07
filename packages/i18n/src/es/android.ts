import type { Entry } from '../catalogue-types';
import type { enAndroid } from '../en-android';

// Android's own wording: "este teléfono" for the iPhone, Google Play for the App Store, a backup
// key that never leaves the phone, and no Apple product named anywhere.
export const esAndroid: { readonly [Key in keyof typeof enAndroid]: Entry } = {
  'ask.howTo.ways':
    'Tres formas de entrar: Añadir rápido (escrito o dicho), escanear un QR o un ticket, y reenviar correos de recibos. Lo que SpendMate pilla espera en tu Bandeja hasta el cierre.',
  'capture.share.headline':
    'Guarda el comprobante como imagen y elígelo en Escanear. Yo leo el importe.',
  'capture.wallet.headline':
    'Este teléfono no tiene Apple Pay. Reenvía los correos de recibos de tu tarjeta y aparecerán solos.',
  'capture.widgets.headline':
    'Mantén pulsado un espacio vacío de la pantalla de inicio, toca Widgets y añade 6pm. Escanear QR y Añadir rápido también están en Ajustes rápidos.',

  'backup.row.on': 'Cifrada · {when}',
  'backup.status.sub': {
    one: '{count} elemento · cifrado. SpendMate funciona igual sin ella.',
    other: '{count} elementos · cifrados. SpendMate funciona igual sin ella.',
  },
  'backup.status.neverSub': 'Cifrada. SpendMate funciona igual sin ella.',
  'backup.off.sub':
    'Se sella en este teléfono antes de salir. La clave se queda en este teléfono, así que no podemos leer nada.',
  'backup.tooLarge':
    'La última copia era demasiado grande para enviarla. Todo sigue en este teléfono.',
  'backup.note':
    'Se hace una copia al día, después del cierre. La clave nunca sale de este teléfono, así que la copia solo se abre aquí, no en un teléfono nuevo.',
  'backup.paused':
    'La copia de seguridad está en pausa sin Max. Tu última copia sigue a salvo, cifrada.',
  'backup.found.title': 'Ya hay una copia de seguridad de este teléfono.',
  'backup.found.sub':
    'Viene de una instalación anterior. Si haces la copia desde aquí, la sustituirá.',
  'backup.found.restoreConfirm': 'Toca otra vez para sustituir los días de este teléfono',
  'backup.found.replace': 'Sustituirla por este teléfono',
  'backup.restore.sub': {
    one: '{count} elemento · cifrado.',
    other: '{count} elementos · cifrados.',
  },
  'backup.restore.none': 'No hay ninguna copia de seguridad de este teléfono.',
  'backup.restore.wrongKey': 'La clave de este teléfono no puede abrir esta copia.',
  'backup.error.keychain':
    'Este teléfono no ha guardado la clave, así que no se ha copiado nada. Inténtalo de nuevo.',
  'backup.error.tooLarge':
    'Esta copia es demasiado grande para enviarla. Todo sigue en este teléfono.',

  'capture.email.sub': 'Sin dirección de reenvío en este teléfono',
  'capture.scan.tip':
    'Mantén pulsado el botón de escanear para Añadir rápido cuando no haya código que escanear.',
  'onboarding.catch.add.body':
    'Mantén pulsado el botón de escanear para Añadir rápido y di “café {amount}”.',
  'today.list.empty':
    'Aún no se ha pillado nada. Escanea un QR o un ticket, o toca + cuando gastes.',

  'looks.restore.none': 'No hay nada que restaurar en esta cuenta de Google.',
  'looks.restore.failed': 'No se ha podido conectar con Google Play. Inténtalo de nuevo.',
  'looks.legal':
    'Los estilos son compras únicas en tu cuenta de Google. Max es una suscripción que puedes cancelar cuando quieras en Google Play. Los precios los muestra Google Play.',
  'look.buying': 'Esperando a Google Play…',
  'look.noteStoreOff':
    'Google Play no responde, así que este estilo no se puede comprar ahora mismo.',
  'max.cta.waiting': 'Esperando a Google Play…',
  'max.terms.storeOff': 'Ahora mismo no se puede comprar Max: Google Play no responde.',
  'max.sub.backup': 'Copia de seguridad cifrada e historial completo.',
  'max.note.backup': 'Copia cifrada',
  'max.welcome.win.more': 'Frascos, viajes y el Anuario',

  'privacy.ai.device.title': 'Solo en este teléfono',
  'privacy.ai.device.unavailable':
    'En Android, SpendMate no tiene un modelo que funcione en el teléfono.',
  'settings.ai.device': 'En este teléfono',
  'privacy.leaves.device.none': 'Nada de IA. Todo se calcula en este teléfono.',
  'receiptEmail.deviceMode': 'Desactivado mientras la IA siga en este teléfono',
  'receiptEmail.deviceMode.body':
    'El correo de recibos necesita que nuestro servidor lea tu correo, así que está desactivado mientras SpendMate mantenga la IA en este teléfono. Escanea el ticket en su lugar.',
  'settings.privacyBody':
    'Tu dinero se queda en este teléfono, cifrado. Para leer tus preguntas de Pregunta a SpendMate y escribir las frases de tu compañero, SpendMate envía a Anthropic, un servicio de IA, la pregunta o unos pocos datos de tu día: importes, lugares y nombres de categorías, nunca tu lista de gastos. Una foto de ticket que tu teléfono no pueda leer también va allí. Anthropic no entrena con ellos y los borra en 30 días. Cuando dices un gasto en voz alta, tu voz va a Deepgram para pasarla a texto. En IA, más arriba, puedes dejar todo esto en este teléfono. La copia de seguridad solo sale si la activas, con cifrado de extremo a extremo. Los informes de fallos van a Sentry sin importes, nombres ni notas, y RevenueCat gestiona las compras.',

  'scan.handoff.store': '{wallet} no está en este teléfono',
  'scan.handoff.savedQr':
    'QR guardado en tu galería: escanéalo desde tus fotos en la app del banco. Te preguntaré cuando vuelvas.',
  'sharing.saved': 'Guardado en tu galería.',
  'sharing.photosOff': 'SpendMate no tiene acceso a tus fotos.',

  'startup.failedSub':
    'No se ha perdido nada. Inténtalo de nuevo y, si sigue pasando, reinicia el teléfono.',
  'voice.unavailable': 'La voz necesita el dictado en {language} en este teléfono',

  'onboarding.privacy.phone': 'Solo en este teléfono',
  'onboarding.privacy.backupSub': 'Cerradas con una clave que nunca sale de este teléfono',

  'capture.alerts.time': 'Diez segundos, una vez',
  'capture.alerts.step1': 'Activa SpendMate en Acceso a notificaciones',
  'capture.alerts.step1Chip': 'Acceso a notificaciones → SpendMate',
  'capture.alerts.step2': 'Deja activadas las notificaciones de tus apps de banco y billetera',
  'capture.alerts.step3': 'Cada pago espera en tu Bandeja hasta el cierre',
  'capture.alerts.step3Chip': 'Bandeja',
  'capture.alerts.tip':
    'Los códigos, los pagos fallidos y las promos se saltan. Un pago que ya pilló un correo no se añade dos veces.',
  'capture.alerts.privacy':
    'Se leen primero en este teléfono. SpendMate solo lee las notificaciones de tus bancos y billeteras. Después nuestro servidor lee cada una otra vez: recibe sus palabras y sus importes, y el saldo si aparece. Los números largos, como cuentas, tarjetas y teléfonos, se ocultan antes.',
  // Android has no model to keep on the phone, so the step's card does not offer that.
  'onboarding.catch.alerts.body':
    'Los avisos de tu banco y tu billetera anotan lo que se movió. Se leen en este teléfono y luego otra vez en nuestro servidor.',
  'capture.alerts.actionAdd': 'Permitir acceso a notificaciones',
  'capture.alerts.actionOpen': 'Ajustes de acceso a notificaciones',

  'widgetsGuide.title': 'Widgets y recuadros',
  'widgetsGuide.home.title': 'Widgets para la pantalla de inicio',
  'widgetsGuide.home.largeWhat':
    'Lo que queda, los gastos más nuevos de hoy, y Escanear QR y Añadir rápido.',
  'widgetsGuide.home.step1': 'Mantén pulsado un espacio vacío de la pantalla de inicio.',
  'widgetsGuide.home.step2': 'Toca Widgets y busca 6pm.',
  'widgetsGuide.home.step3':
    'Mantén pulsado Puedes gastar hoy o Hoy y arrástralo a su sitio. Ensancha Puedes gastar hoy para tener Escanear QR y Añadir rápido.',
  'capture.settings.widgetsValue': 'Inicio y recuadros',
  // Settings pages: the receipts read and the money kept on this phone.
  'catch.reading.explain':
    'Este móvil lee los recibos que compartes o escaneas. Un punto marca el que tuviste que corregir: el importe o la tienda.',
  'privacyPage.headline': 'Tu dinero se queda en este móvil, cifrado.',
  'privacyPage.keep': 'Guardarlo todo en este móvil',

  // Capture: Android reads bank alerts through Notification access, not a Shortcuts automation.
  'notify.quiet.soft':
    'Nada de {way} en {count} días. ¿SpendMate sigue teniendo acceso a las notificaciones?',
  'notify.quiet.cheeky':
    'Nada de {way} en {count} días. ¿Mucha calma, o SpendMate perdió el acceso a las notificaciones?',
  'notify.quiet.roast':
    'Nada de {way} en {count} días. O eres pura disciplina o SpendMate perdió el acceso a las notificaciones.',
  'notify.quiet.plain':
    'Nada de {way} en {count} días. Comprueba que SpendMate siga teniendo acceso a las notificaciones.',
};

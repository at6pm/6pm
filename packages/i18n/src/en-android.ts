import type { Variants } from './catalogue-types';

/**
 * How Android reads the keys that are not true there as the catalogue writes them: "this phone"
 * for "this iPhone", Google Play for the App Store, a backup key that stays on the phone, no share
 * sheet, Apple Pay or Siri to point at, and Android's own way to add widgets.
 */
export const enAndroid = {
  // Ask: the ways in that this phone has, and what to do instead of the ones it lacks.
  'ask.howTo.ways':
    'Three ways in: Quick add (typed or said), scanning a QR or a receipt, and forwarding receipt emails. What 6pm catches waits in your Inbox until the close.',
  'capture.share.headline':
    'Save the receipt as a picture, then choose it in Scan. I’ll read the amount.',
  'capture.wallet.headline':
    'Apple Pay isn’t on this phone. Forward your card’s receipt emails and they turn up on their own.',
  'capture.widgets.headline':
    'Hold an empty spot on your Home screen, tap Widgets and add 6pm. Scan QR and Quick add are Quick Settings tiles too.',

  // Backup: the key is kept on this phone only, so a backup opens only here.
  'backup.row.on': 'Encrypted · {when}',
  'backup.status.sub': {
    one: '{count} item · encrypted. SpendMate still works without it.',
    other: '{count} items · encrypted. SpendMate still works without it.',
  },
  'backup.status.neverSub': 'Encrypted. SpendMate still works without it.',
  'backup.off.sub':
    'Sealed on this phone before it leaves. The key stays on this phone, so we can’t read a thing.',
  'backup.tooLarge': 'The last backup was too big to send. Everything is still on this phone.',
  'backup.note':
    'Backs up once a day, after you close. The key never leaves this phone, so a backup opens only here, not on a new phone.',
  'backup.paused': 'Backup is paused without Max. Your last backup is still safe, encrypted.',
  'backup.found.title': 'There’s already a backup for this phone.',
  'backup.found.sub': 'It came from an earlier install. Backing up from here would replace it.',
  'backup.found.restoreConfirm': 'Tap again to replace this phone’s days',
  'backup.found.replace': 'Replace it with this phone',
  'backup.restore.sub': { one: '{count} item · encrypted.', other: '{count} items · encrypted.' },
  'backup.restore.none': 'No backup found for this phone.',
  'backup.restore.wrongKey': 'The key on this phone can’t open this backup.',
  'backup.error.keychain': 'This phone wouldn’t keep the key, so nothing was backed up. Try again.',
  'backup.error.tooLarge': 'This backup is too big to send. Everything is still on this phone.',

  // How spending gets caught.
  'capture.email.sub': 'No forwarding address on this phone',
  'capture.scan.tip': 'Hold the scan button for Quick add when there’s no code to scan.',
  'onboarding.catch.add.body': 'Hold the scan button for Quick add and say “coffee {amount}”.',
  'today.list.empty': 'Nothing caught yet. Scan a QR or a receipt, or tap + when you spend.',

  // Looks and Max are bought through Google Play.
  'looks.restore.none': 'Nothing to restore on this Google account.',
  'looks.restore.failed': 'Couldn’t reach Google Play. Try again.',
  'looks.legal':
    'Looks are one-time purchases on your Google account. Max is a subscription you can cancel any time in Google Play. Prices are shown by Google Play.',
  'look.buying': 'Waiting for Google Play…',
  'look.noteStoreOff': 'Google Play isn’t answering, so this look can’t be bought just yet.',
  'max.cta.waiting': 'Waiting for Google Play…',
  'max.terms.storeOff': 'Max can’t be bought just now: Google Play isn’t answering.',
  'max.sub.backup': 'Encrypted backup and full history.',
  'max.note.backup': 'Encrypted backup',
  'max.welcome.win.more': 'Pots, travel and the Year book',

  // Where AI runs, and privacy.
  'privacy.ai.device.title': 'Only on this phone',
  'privacy.ai.device.unavailable': 'On Android, SpendMate has no model to run on the phone.',
  'settings.ai.device': 'On this phone',
  'privacy.leaves.device.none': 'Nothing AI. Everything is worked out on this phone.',
  'receiptEmail.deviceMode': 'Off while AI stays on this phone',
  'receiptEmail.deviceMode.body':
    'Receipt email needs our server to read your mail, so it’s off while SpendMate keeps AI on this phone. Scan the receipt instead.',
  'settings.privacyBody':
    'Your money stays on this phone, encrypted. To read your Ask questions and write your companion’s lines, SpendMate sends Anthropic, an AI service, the question or a few facts about your day: amounts, places and category names, never your list of spends. A receipt photo your phone can’t read goes there too. Anthropic doesn’t train on them and deletes them within 30 days. When you say a spend, your voice goes to Deepgram to become text. Under AI, above, you can keep all of this on this phone. Backup leaves only if you turn it on, end-to-end encrypted. Crash reports go to Sentry without amounts, names or notes, and RevenueCat handles purchases.',

  // Scan's bank hand-off, and pictures saved to the phone.
  'scan.handoff.store': '{wallet} isn’t on this phone',
  'scan.handoff.savedQr':
    'QR saved to your gallery: scan it from your photos in the bank app. I’ll ask when you’re back.',
  'sharing.saved': 'Saved to your gallery.',
  'sharing.photosOff': 'Photo access is off for 6pm.',

  'startup.failedSub': 'Nothing is lost. Try again, and if it keeps happening, restart your phone.',
  'voice.unavailable': 'Voice needs {language} dictation on this phone',

  // The privacy promise: this phone, and a backup key that stays on it.
  'onboarding.privacy.phone': 'Only on this phone',
  'onboarding.privacy.backupSub': 'Locked with a key that never leaves this phone',

  // Bank alerts: read by the notification listener, turned on under Notification access.
  'capture.alerts.time': 'Ten seconds, once',
  'capture.alerts.step1': 'Turn on SpendMate under Notification access',
  'capture.alerts.step1Chip': 'Notification access → SpendMate',
  'capture.alerts.step2': 'Keep your bank and wallet apps’ notifications on',
  'capture.alerts.step3': 'Each payment waits in your Inbox for the close',
  'capture.alerts.step3Chip': 'Inbox',
  'capture.alerts.tip':
    'Codes, failed payments and promos are skipped. A payment an email already caught isn’t added twice.',
  'capture.alerts.privacy':
    'Read on this phone first. SpendMate reads only your banks’ and wallets’ notifications. Each is then read a second time on our server, which gets its words and amounts, the balance too if it prints one. Long numbers such as accounts, cards and phones are hidden first.',
  // Android has no model to keep on the phone, so the step's card does not offer that.
  'onboarding.catch.alerts.body':
    'Your bank and wallet notifications log what moved. They’re read on this phone, then once more on our server.',
  'capture.alerts.actionAdd': 'Allow notification access',
  'capture.alerts.actionOpen': 'Notification access settings',

  // The widgets guide: Android's Home screen widgets and Quick Settings tiles.
  'widgetsGuide.title': 'Widgets & tiles',
  'widgetsGuide.home.title': 'Home screen widgets',
  'widgetsGuide.home.largeWhat': 'What’s left, today’s newest spends, and Scan QR and Quick add.',
  'widgetsGuide.home.step1': 'Touch and hold an empty spot on your Home screen.',
  'widgetsGuide.home.step2': 'Tap Widgets, then find 6pm.',
  'widgetsGuide.home.step3':
    'Hold Safe today or Today and drag it into place. Stretch Safe today wider for Scan QR and Quick add.',
  'capture.settings.widgetsValue': 'Home & tiles',
  // Settings pages: the receipts read and the money kept on this phone.
  'catch.reading.explain':
    'Receipts you share or scan are read by this phone. A dot marks one you had to fix: its amount or its shop.',
  'privacyPage.headline': 'Your money stays on this phone, encrypted.',
  'privacyPage.keep': 'Keep all of it on this phone',

  // Capture: Android reads bank alerts through Notification access, not a Shortcuts automation.
  'notify.quiet.soft':
    'Nothing from {way} in {count} days. Does SpendMate still have notification access?',
  'notify.quiet.cheeky':
    'Nothing from {way} in {count} days. Very calm, or did SpendMate lose notification access?',
  'notify.quiet.roast':
    'Nothing from {way} in {count} days. Either you’re a saint or SpendMate lost notification access.',
  'notify.quiet.plain':
    'Nothing from {way} in {count} days. Check that SpendMate still has notification access.',
} as const satisfies Variants;

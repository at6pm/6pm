import type { Catalogue } from '../catalogue-types';
import { jaMaxCodes } from './max-codes';
import { jaAsk } from './ask';
import { jaAskActions } from './ask-actions';
import { jaAskChat } from './ask-chat';
import { jaAskLedger } from './ask-ledger';
import { jaBackup } from './backup';
import { jaBanks } from './banks';
import { jaCaptureAlerts } from './capture-alerts';
import { jaCaptureWalk } from './capture-walk';
import { jaCategories } from './categories';
import { jaClose } from './close';
import { jaCompanion } from './companion';
import { jaCompanions } from './companions';
import { jaDiary } from './diary';
import { jaDuo } from './duo';
import { jaExport } from './export';
import { jaInsights } from './insights';
import { jaInsightsHabits } from './insights-habits';
import { jaIntents } from './intents';
import { jaLooks } from './looks';
import { jaMoneyIn } from './money-in';
import { jaQuickAdd } from './quick-add';
import { jaPotsClose } from './pots-close';
import { jaPotsPlan } from './pots-plan';
import { jaPots } from './pots';
import { jaNative } from './native';
import { jaOnboarding } from './onboarding';
import { jaPlan } from './plan';
import { jaPrivacyAi } from './privacy-ai';
import { jaReceiptEmail } from './receipt-email';
import { jaScan } from './scan';
import { jaShareExt } from './share-ext';
import { jaSharing } from './sharing';
import { jaShareCards } from './share-cards';
import { jaShareCardsIncome } from './share-cards-income';
import { jaSurfaces } from './surfaces';
import { jaWidgets } from './widgets';
import { jaToday } from './today';
import { jaTogether } from './together';
import { jaTravel } from './travel';
import { jaVoice } from './voice';
import { jaWidgetsGuide } from './widgets-guide';
import { jaYearBook } from './year-book';
import { jaFirstCatch } from './first-catch';
import { jaCaptureLog } from './capture-log';
import { jaSettingsPages } from './settings-pages';
import { jaPhoto } from './photo';
import { jaMoneyReaches } from './money-reaches';
import { jaIncome } from './income';
import { jaWork } from './work';
import { jaRequests } from './requests';
import { jaWorkYear } from './work-year';
import { jaImport } from './import';
import { jaOwed } from './owed';
import { jaNotifications } from './notifications';
import { jaFunnel } from './funnel';
import { jaSeason } from './season';
import { importSketchEnglish, importSketchMomo } from '../en-import';

export { jaAndroid } from './android';

/** Japanese: every key of the English catalogue. */
export const ja: Catalogue = {
  ...jaMaxCodes,
  ...jaOnboarding,
  ...jaDiary,
  ...jaYearBook,
  ...jaPlan,
  ...jaClose,
  ...jaToday,
  ...jaCategories,
  ...jaScan,
  ...jaBanks,
  ...jaLooks,
  ...jaCompanion,
  ...jaInsights,
  ...jaInsightsHabits,
  ...jaBackup,
  ...jaExport,
  ...jaAsk,
  ...jaAskLedger,
  ...jaAskChat,
  ...jaAskActions,
  ...jaPrivacyAi,
  ...jaNative,
  ...jaSharing,
  ...jaShareCards,
  ...jaShareCardsIncome,
  ...jaShareExt,
  ...jaIntents,
  ...jaCaptureWalk,
  ...jaCaptureAlerts,
  ...jaVoice,
  ...jaSurfaces,
  ...jaWidgets,
  ...jaTogether,
  ...jaReceiptEmail,
  ...jaTravel,
  ...jaCompanions,
  ...jaWidgetsGuide,
  ...jaDuo,
  ...jaMoneyIn,
  ...jaQuickAdd,
  ...jaPotsClose,
  ...jaPotsPlan,
  ...jaPots,
  ...jaFirstCatch,
  ...jaCaptureLog,
  ...jaSettingsPages,
  ...jaPhoto,
  ...jaMoneyReaches,
  ...jaIncome,
  ...jaWork,
  ...jaRequests,
  ...jaWorkYear,
  ...jaImport,
  ...jaOwed,
  ...importSketchMomo,
  ...jaSeason,
  ...jaNotifications,
  ...jaFunnel,
};

/**
 * Texts Japanese writes exactly as English does (names, codes, a word the language borrows),
 * beyond the list every language shares.
 */
export const jaSameAsEnglish: readonly string[] = [
  'work-{year}.csv',
  'work-costs-{year}.csv',
  ...importSketchEnglish,
  'App',
  'From',
  'Log to 6pm',
  'QR',
  'iCloud · {when}',
  'you@at6pm.app',
  '{who} · {day}',
  '— SpendMate',
  '≈ {amount}',
];

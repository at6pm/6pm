import type { Href } from 'expo-router';
import * as Application from 'expo-application';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { oklchSrgbHex } from '@6pm/theme';

import { deviceAlertReadsWaiting } from '../data/device-alert-read-waiting';
import { deviceCaptureLog } from '../data/device-capture-log';
import { useMoney, useMoneyStore } from '../data/money-provider';
import { DEFAULT_PLAN } from '../data/plan-settings';
import { devicePhotoFiles } from '../data/device-photo-files';
import { settingsActions } from '../data/settings-actions';
import { cancelCloseReminder } from '../features/onboarding/close-reminder';
import { reloadNotificationSettings } from '../features/reminders/notification-prefs';
import { useReminderPermission } from '../features/reminders/reminder-permission';
import { UpdateSettingsRow } from '../features/updates/update-host';
import { BackupRow } from '../features/backup/backup-row';
import { currencyName } from '../features/currency/currency-choices';
import { AiSettingsRow } from '../features/privacy/ai-settings-row';
import { useAiMode } from '../features/privacy/use-ai-mode';
import { CaptureSettingsSection } from '../features/capture-guide/capture-settings-section';
import { useDeleteBackup } from '../features/backup/use-backup';
import { ExportRow } from '../features/export/export-row';
import { ImportSettingsRow } from '../features/import/import-row';
import { deviceMaxChannel } from '../features/purchases/max-codes/device-max-channel';
import { MaxCodesSection } from '../features/purchases/max-codes/max-codes-section';
import { useCompanionSettingsStore } from '../features/companion/companion-settings-provider';
import { useLookSettingsStore } from '../features/looks/look-settings-provider';
import { CompanionCard } from '../features/settings/companion-card';
import { SettingsLookCard } from '../features/settings/settings-look-card';
import { SettingsMaxCard } from '../features/settings/settings-max-card';
import { useMonthReading } from '../features/settings/read-on-phone';
import { SettingRow, SettingsSection } from '../features/settings/setting-rows';
import { SettingsBanksRow } from '../features/settings/settings-banks-row';
import { ReceivingAccountRow } from '../features/owed/receiving-account-row';
import { nativeReach } from '../features/surfaces/native-reach';
import { TravelSettingsRow } from '../features/travel/travel-row';
import { useI18n } from '../i18n/i18n';
import { homeCurrencyOf } from '../money/use-money-format';
import { haptics } from '../ui/haptics';
import { PressScale } from '../ui/primitives/press-scale';
import { useToast } from '../ui/toast/toast-host';
import { useTheme } from '../ui/theme/theme';
import { body, display } from '../ui/type/fonts';

const DELETE_RED = oklchSrgbHex(0.66, 0.19, 25);
/** How long "Tap again to delete everything" stays armed. */
const ARM_MS = 3000;

export default function Settings() {
  const router = useRouter();
  const safe = useSafeAreaInsets();
  const { palette } = useTheme();
  const { t, language, setLanguage } = useI18n();
  const tr = (vi: string, en: string) => language === 'vi' ? vi : en;
  const toast = useToast();
  const snap = useMoney();
  const store = useMoneyStore();
  const actions = useMemo(() => settingsActions(store, devicePhotoFiles), [store]);
  const lookStore = useLookSettingsStore();
  const companionStore = useCompanionSettingsStore();
  const deleteBackup = useDeleteBackup();
  const plan = snap.plan ?? DEFAULT_PLAN;
  const [armed, setArmed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const reminders = useReminderPermission();
  const reading = useMonthReading();
  const aiMode = useAiMode();
  // The wheels move the time at once; the plan (and the reminder that follows it) is saved when they rest.
  const disarm = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(disarm.current), []);

  const deleteAll = () => {
    if (deleting) return;
    haptics.tap();
    if (!armed) {
      setArmed(true);
      disarm.current = setTimeout(() => setArmed(false), ARM_MS);
      return;
    }
    clearTimeout(disarm.current);
    setArmed(false);
    setDeleting(true);
    // The server copy goes first, while the key that names it is still on the phone.
    deleteBackup()
      .then(() => actions.deleteAll())
      .then(() => {
        // The data is gone: what follows must not turn a finished delete into an error.
        setLanguage(null);
        void cancelCloseReminder().catch(() => undefined);
        // The capture log holds the words every catch was read from: it goes with the rest.
        void deviceCaptureLog.turnOff().catch(() => undefined);
        // So do the alerts still waiting for their second reading, with their words.
        void deviceAlertReadsWaiting.clear().catch(() => undefined);
        // And where a Max code link brought the phone from.
        void deviceMaxChannel.forget().catch(() => undefined);
        return Promise.all([
          lookStore.reload(),
          companionStore.reload(),
          reloadNotificationSettings(store.db),
        ]).catch(() => undefined);
      })
      .then(() => router.dismissTo('/'))
      .catch(() => toast(t('settings.deleteFailed')))
      .finally(() => setDeleting(false));
  };
  const openMax = () => router.push({ pathname: '/max', params: { from: 'looks' } });

  return (
    <View style={{
      flex: 1,
      paddingTop: safe.top,
      backgroundColor: palette.sheetSolid,
    }}>
      <View style={{
        height: 56,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomWidth: 0.5,
        borderBottomColor: palette.hair,
      }}>
        <Text
          numberOfLines={1}
          style={{ ...body(18, 650), color: palette.ink }}
        >
          {t('home.settings')}
        </Text>

        <PressScale
          accessibilityRole="button"
          onPress={() => {
            haptics.tap();
            if (router.canGoBack()) router.back();
            else router.replace('/');
          }}
          style={{
            position: 'absolute',
            right: 16,
            minHeight: 44,
            justifyContent: 'center',
            paddingHorizontal: 6,
          }}
        >
          <Text style={{ ...body(16, 650), color: palette.ink }}>
            {t('common.done')}
          </Text>
        </PressScale>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: safe.bottom + 24,
          gap: 26,
        }}
      >
      <SettingsSection title={tr('Quản lý tài chính', 'Money management')}>
        <SettingRow
          first
          icon="payments"
          label={tr('Nguồn thu nhập', 'Income sources')}
          onPress={() => router.push('/reach?from=plan')}
        />
        <SettingRow
          icon="payments"
          label={tr('Ngân sách', 'Budget')}
          onPress={() => router.push('/budget-plan')}
        />
        <SettingRow
          icon="receipt_long"
          label={t('plan.fixedBills.title')}
          onPress={() => router.push('/fixed-bills' as Href)}
        />
        <SettingRow
          icon="payments"
          label={t('settings.currency')}
          value={currencyName(homeCurrencyOf(snap.plan))}
          onPress={() => router.push('/currency')}
        />
      </SettingsSection>

      <SettingsSection title={tr('Tiết kiệm', 'Savings')}>
        <SettingRow
          first
          icon="payments"
          label={tr('Hũ tiết kiệm', 'Savings jars')}
          onPress={() => router.push('/pots')}
        />
        <SettingRow
          icon="payments"
          label={tr('Hũ Tết', 'New Year jar')}
          onPress={() => router.push('/new-year-jar')}
        />
      </SettingsSection>

      <Text style={{ ...body(17, 700), color: palette.ink }}>
        {tr('Cá nhân hóa', 'Personalization')}
      </Text>

      <SettingsLookCard onPress={() => router.push('/looks')} />

      <CompanionCard
        persona={plan.persona}
        serious={plan.serious}
        onPersona={(persona) => void actions.updatePlan({ persona })}
        onSerious={(serious) => void actions.updatePlan({ serious })}
      />

      <SettingsSection title={tr('Giao diện và ngôn ngữ', 'Appearance and language')}>
        <SettingRow
          first
          icon="category"
          label={t('settings.categories')}
          value={String(snap.categories.length)}
          onPress={() => router.push('/categories')}
        />
        <SettingRow
          icon="translate"
          label={t('settings.language')}
          value={t('settings.languageName')}
          onPress={() => router.push('/language')}
        />
      </SettingsSection>

      <SettingsSection title={tr('Tiện ích', 'Utilities')}>
        <AiSettingsRow />
        <SettingRow
          icon={
            reminders === null || reminders === 'granted'
              ? 'notifications'
              : 'notifications_off'
          }
          label={t('settings.notifications')}
          value={
            reminders === null || reminders === 'granted'
              ? t('settings.notificationsOn')
              : t('settings.remindersOff')
          }
          onPress={() => router.push('/notifications')}
        />
        {nativeReach.homeWidgets ? (
          <SettingRow
            icon="widgets"
            label={t('capture.settings.widgets')}
            value={t('capture.settings.widgetsValue')}
            onPress={() => router.push({
              pathname: '/capture-guide',
              params: { source: 'widgets' },
            })}
          />
        ) : null}
        {nativeReach.backTap ? (
          <SettingRow
            icon="touch_app"
            label={t('capture.backTap.name')}
            value={t('capture.status.on')}
            onPress={() => router.push({
              pathname: '/capture-guide',
              params: { source: 'backTap' },
            })}
          />
        ) : null}
        <SettingsBanksRow />
        <ReceivingAccountRow />
        <TravelSettingsRow />
      </SettingsSection>

      <CaptureSettingsSection
        onOpen={(source) => {
          haptics.tick();
          router.push({ pathname: '/capture-guide', params: { source } });
        }}
      />

      <SettingsSection title={tr('Dữ liệu', 'Data')}>
        <BackupRow />
        <ImportSettingsRow />
        <ExportRow />
      </SettingsSection>

      <SettingsSection title={tr('Quyền riêng tư', 'Privacy')}>
        <SettingRow
          first
          icon="lock"
          label={t('settings.privacy')}
          value={aiMode === 'device'
            ? t('settings.privacy.all')
            : t('settings.privacy.mostly')}
          onPress={() => router.push('/privacy')}
        />
        <SettingRow
          icon="receipt_long"
          label={t('catch.reading.title')}
          value={
            reading && reading.accuracy.total > 0
              ? t('catch.reading.of', {
                  right: reading.accuracy.right,
                  total: reading.accuracy.total,
                })
              : t('catch.reading.none')
          }
          onPress={() => router.push('/read-on-phone')}
        />
      </SettingsSection>

      {Platform.OS === 'ios' ? (
        <SettingsSection title={t('update.section')}>
          <UpdateSettingsRow />
        </SettingsSection>
      ) : null}

      <SettingsMaxCard onPress={openMax} />
      <MaxCodesSection />

      <View style={{ gap: 8 }}>
        <PressScale
          accessibilityRole="button"
          accessibilityState={{ busy: deleting }}
          onPress={deleteAll}
          style={{
            height: 50,
            borderRadius: 18,
            backgroundColor: palette.cell,
            boxShadow: palette.cardShadow,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ ...body(16, 600), color: DELETE_RED }}>
            {deleting
              ? t('settings.deleting')
              : armed
                ? t('settings.deleteAllConfirm')
                : t('settings.deleteAll')}
          </Text>
        </PressScale>
      </View>

      <View style={{ alignItems: 'center', gap: 4, paddingTop: 4, paddingHorizontal: 20 }}>
        <Text style={{ ...display(18, 500), color: palette.ink }}>SpendMate</Text>
        <Text style={{ ...body(13), color: palette.inkSoft }}>
          {t('settings.version', {
            version: `${Application.nativeApplicationVersion ?? ''} (${Application.nativeBuildVersion ?? ''})`,
          })}
        </Text>
      </View>
    </ScrollView>
    </View>
  );
}

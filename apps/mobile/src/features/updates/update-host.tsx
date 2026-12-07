import * as Application from 'expo-application';
import { usePathname } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import {
  createContext, useContext, useCallback,
  useEffect, useRef, useState, type ReactNode,
} from 'react';
import {
  AppState, Linking, Modal, Platform,
  ScrollView, Text, View,
} from 'react-native';

import { useDay } from '../../data/money-provider';
import { useI18n } from '../../i18n/i18n';
import { useTheme } from '../../ui/theme/theme';
import { useToast } from '../../ui/toast/toast-host';
import { PressScale } from '../../ui/primitives/press-scale';
import { body } from '../../ui/type/fonts';
import { SettingRow } from '../settings/setting-rows';
import {
  fetchRelease, isNewerVersion, RELEASE_PAGE,
  type AppRelease,
} from './update-service';

const CHECK_KEY = 'spendmate.update.lastCheck';
const CHECK_INTERVAL = 24 * 60 * 60 * 1000;

const UpdateContext = createContext<{
  check: () => void;
  checking: boolean;
} | null>(null);

export function UpdateHost({
  children,
}: { readonly children: ReactNode }) {
  const { t } = useI18n();
  const { palette } = useTheme();
  const toast = useToast();
  const day = useDay();
  const ready = day !== null;
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const current = Application.nativeApplicationVersion ?? '';

  const [release, setRelease] = useState<AppRelease | null>(null);
  const [checking, setChecking] = useState(false);
  const busy = useRef(false);
  const lastCheck = useRef(0);

  const check = useCallback(async (manual: boolean) => {
    if (Platform.OS !== 'ios' || !current || busy.current) return;

    if (!manual && pathRef.current !== '/') return;

    busy.current = true;

    try {
      if (!manual) {
        const saved = await SecureStore.getItemAsync(CHECK_KEY)
          .catch(() => null);
        const stored = Number(saved ?? 0);
        const last = Math.max(lastCheck.current, stored || 0);
        const elapsed = Date.now() - last;

        if (elapsed >= 0 && elapsed < CHECK_INTERVAL) return;
      }

      lastCheck.current = Date.now();

      await SecureStore.setItemAsync(
        CHECK_KEY, String(lastCheck.current),
      ).catch(() => undefined);

      if (!mounted.current) return;
      setChecking(true);

      const latest = await fetchRelease();

      if (!mounted.current || AppState.currentState !== 'active') return;
      if (!manual && pathRef.current !== '/') return;

      if (isNewerVersion(latest.version, current)) {
        setRelease(latest);
      } else if (manual) {
        toast(t('update.current'));
      }
    } catch {
      if (manual && mounted.current) toast(t('update.failed'));
    } finally {
      busy.current = false;
      if (mounted.current) setChecking(false);
    }
  }, [current, t, toast]);

  useEffect(() => {
    if (!ready || pathname !== '/' || __DEV__ || Platform.OS !== 'ios') return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (AppState.currentState === 'active') {
          void check(false);
        }
      }, 3000);
    };

    schedule();

    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') schedule();
      else clearTimeout(timer);
    });

    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [ready, pathname, check]);

  const install = async () => {
    if (!release) return;

    const url =
      'sidestore://install?url=' +
      encodeURIComponent(release.downloadURL);

    try {
      await Linking.openURL(url);
      setRelease(null);
    } catch {
      try {
        await Linking.openURL(RELEASE_PAGE);
        setRelease(null);
      } catch {
        toast(t('update.failed'));
      }
    }
  };

  return (
    <UpdateContext.Provider value={{
      check: () => void check(true),
      checking,
    }}>
      {children}

      <Modal
        visible={release !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setRelease(null)}
      >
        <View style={{
          flex: 1,
          justifyContent: 'center',
          padding: 24,
          backgroundColor: 'rgba(0,0,0,0.45)',
        }}>
          <View style={{
            width: '100%',
            maxWidth: 440,
            maxHeight: '85%',
            alignSelf: 'center',
            backgroundColor: palette.sheetSolid,
            borderRadius: 28,
            padding: 22,
            gap: 16,
          }}>
            <Text accessibilityRole="header" style={{
              ...body(22, 700),
              color: palette.ink,
              textAlign: 'center',
            }}>
              {t('update.title')}
            </Text>

            <Text style={{
              ...body(17, 650),
              color: palette.ink,
              textAlign: 'center',
            }}>
              SpendMate {release?.version}
            </Text>

            <View style={{
              borderRadius: 18,
              backgroundColor: palette.cell,
              padding: 14,
              gap: 10,
            }}>
              {[
                [t('update.installed'), current],
                [t('update.latest'), release?.version ?? ''],
                [
                  t('update.size'),
                  `${((release?.size ?? 0) / 1000000).toFixed(1)} MB`,
                ],
              ].map(([label, value], index) => (
                <View key={index} style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}>
                  <Text style={{
                    ...body(14),
                    color: palette.inkSoft,
                    flex: 1,
                  }}>{label}</Text>
                  <Text style={{
                    ...body(14, 650),
                    color: palette.ink,
                  }}>{value}</Text>
                </View>
              ))}
            </View>

            <Text style={{
              ...body(16, 700),
              color: palette.ink,
            }}>
              {t('update.whatsNew')}
            </Text>

            <ScrollView style={{ flexGrow: 0, maxHeight: 220 }}>
              <Text selectable style={{
                ...body(14),
                color: palette.inkSoft,
                lineHeight: 22,
              }}>
                {release?.localizedDescription}
              </Text>
            </ScrollView>

            <PressScale
              accessibilityRole="button"
              onPress={() => void install()}
              style={{
                minHeight: 52,
                borderRadius: 18,
                backgroundColor: palette.btnBg,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 12,
              }}
            >
              <Text style={{
                ...body(16, 700),
                color: palette.btnFg,
                textAlign: 'center',
              }}>
                {t('update.install')}
              </Text>
            </PressScale>

            <PressScale
              accessibilityRole="button"
              onPress={() => setRelease(null)}
              style={{
                minHeight: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{
                ...body(15, 600),
                color: palette.inkSoft,
              }}>
                {t('update.later')}
              </Text>
            </PressScale>
          </View>
        </View>
      </Modal>
    </UpdateContext.Provider>
  );
}

export function UpdateSettingsRow() {
  const { t } = useI18n();
  const update = useContext(UpdateContext);

  if (!update || Platform.OS !== 'ios') return null;

  return (
    <SettingRow
      first
      icon="download"
      label={t('update.check')}
      value={update.checking
        ? t('update.checking')
        : Application.nativeApplicationVersion ?? ''}
      {...(update.checking ? {} : { onPress: update.check })}
    />
  );
}

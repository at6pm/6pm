import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useI18n } from '../i18n/i18n';
import { Symbol } from '../ui/icons/symbol';
import { haptics } from '../ui/haptics';
import { SheetScreen } from '../ui/navigation/sheet-screen';
import { PressScale } from '../ui/primitives/press-scale';
import { useTheme } from '../ui/theme/theme';
import { body } from '../ui/type/fonts';

export default function PhotoMenu() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useI18n();

  const options = [
    {
      key: 'camera',
      icon: 'photo_camera',
      title: t('photo.menu.camera'),
      subtitle: t('photo.menu.cameraHint'),
    },
    {
      key: 'qr',
      icon: 'qr_code_scanner',
      title: t('photo.menu.qr'),
      subtitle: t('photo.menu.qrHint'),
    },
    {
      key: 'photos',
      icon: 'photo_library',
      title: t('photo.menu.library'),
      subtitle: t('photo.menu.libraryHint'),
    },
  ] as const;

  return (
    <SheetScreen
      fit
      gap={16}
      title={t('photo.menu.title')}
    >
      <Text style={{
        ...body(14),
        color: palette.inkSoft,
        textAlign: 'center',
      }}>
        {t('photo.menu.hint')}
      </Text>

      <View style={{
        backgroundColor: palette.cell,
        borderRadius: 26,
        boxShadow: palette.cardShadow,
        overflow: 'hidden',
      }}>
        {options.map((item, index) => (
          <PressScale
            key={item.key}
            accessibilityRole="button"
            highlight
            onPress={() => {
              haptics.tap();
              if (item.key === 'qr') {
                router.replace('/scan');
              } else {
                router.replace({
                  pathname: '/quick-add',
                  params: {
                    face: 'out',
                    photoSource: item.key,
                  },
                });
              }
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: 16,
              borderTopWidth: index === 0 ? 0 : 0.5,
              borderTopColor: palette.hair,
            }}
          >
            <View style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: palette.chipBg,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Symbol name={item.icon} size={24} color={palette.ink} />
            </View>

            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{
                ...body(16, 600),
                color: palette.ink,
              }}>{item.title}</Text>
              <Text style={{
                ...body(12.5),
                color: palette.inkSoft,
              }}>{item.subtitle}</Text>
            </View>

            <Symbol name="chevron_right" size={20} color={palette.inkSoft} />
          </PressScale>
        ))}
      </View>

      <PressScale
        accessibilityRole="button"
        onPress={() => router.back()}
        style={{
          backgroundColor: palette.chipBg,
          borderRadius: 18,
          padding: 15,
          alignItems: 'center',
        }}
      >
        <Text style={{
          ...body(16, 600),
          color: palette.ink,
        }}>{t('photo.menu.cancel')}</Text>
      </PressScale>
    </SheetScreen>
  );
}

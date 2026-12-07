import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { keepPhotoAt } from '../../data/device-photo-files';
import { useMoneyActions } from '../../data/money-provider';
import { useI18n } from '../../i18n/i18n';
import { useTheme } from '../../ui/theme/theme';
import { useToast } from '../../ui/toast/toast-host';
import {
  CameraOff,
  dropWaitingPhoto,
  photoInto,
  waitingPhotoUri,
} from '../details/photo-sources';

export function useWaitingPhoto(saving: RefObject<boolean>) {
  const { t } = useI18n();
  const toast = useToast();
  const actions = useMoneyActions();
  const [photos, setPhotos] = useState<string[]>([]);
  const waiting = useRef<string[]>([]);
  const picking = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (!saving.current) {
        waiting.current.forEach(dropWaitingPhoto);
        waiting.current = [];
      }
    };
  }, [saving]);

  const failed = (error: unknown) =>
    toast(t(error instanceof CameraOff ? 'photo.cameraOff' : 'photo.failed'));

  const update = (next: string[]) => {
    waiting.current = next;
    if (mounted.current) setPhotos(next);
  };

  return {
    photo: photos[0] ?? null,
    photos,
    pick: (key: string) => {
      if (picking.current || saving.current) return;
      if (waiting.current.length >= 3) {
        toast('Tối đa 3 ảnh');
        return;
      }
      picking.current = true;
      const uri = waitingPhotoUri();
      void photoInto(key === 'camera' ? 'camera' : 'photos', uri)
        .then((got) => {
          if (!got || !mounted.current || saving.current) {
            dropWaitingPhoto(uri);
            return;
          }
          update([...waiting.current, uri]);
        })
        .catch((error) => {
          dropWaitingPhoto(uri);
          failed(error);
        })
        .finally(() => { picking.current = false; });
    },
    drop: (uri?: string) => {
      const removed = uri ? waiting.current.filter(p => p === uri) : waiting.current;
      removed.forEach(dropWaitingPhoto);
      update(uri ? waiting.current.filter(p => p !== uri) : []);
    },
    keepWith: async (spendId: string) => {
      const pending = [...waiting.current];
      for (const from of pending) {
        try {
          const saved = await actions.appendPhoto(
            spendId,
            to => keepPhotoAt(from, to).then(() => true),
          );
          if (!saved) toast(t('photo.failed'));
        } catch (error) {
          failed(error);
        } finally {
          dropWaitingPhoto(from);
        }
      }
      update([]);
    },
  };
}

export function TicketWithPrint({
  photos,
  onPick,
  onDrop,
  children,
}: {
  readonly photos: readonly string[];
  readonly onPick: (key: string) => void;
  readonly onDrop: (uri?: string) => void;
  readonly children: ReactNode;
}) {
  const { palette } = useTheme();
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const current = Math.min(index, Math.max(0, photos.length - 1));
  const uri = photos[current];

  return (
    <View style={{ gap: 8 }}>
      <View style={{
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: palette.chipBg,
      }}>
        {uri ? (
          <>
            <Image
              source={{ uri }}
              resizeMode="cover"
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
              }}
            />
            <View pointerEvents="none" style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,.55)',
            }} />
          </>
        ) : null}

        <View style={{
          minHeight: uri ? 220 : 0,
          justifyContent: 'space-between',
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 10,
          }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {photos.length < 3 ? (
                <>
                  <Pressable onPress={() => onPick('camera')}
                    style={{
                      padding: 9,
                      borderRadius: 12,
                      backgroundColor: uri ? '#0008' : palette.sheet,
                    }}>
                    <Text style={{ color: uri ? '#fff' : palette.ink }}>
                      {t('photo.take')}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => onPick('photos')}
                    style={{
                      padding: 9,
                      borderRadius: 12,
                      backgroundColor: uri ? '#0008' : palette.sheet,
                    }}>
                    <Text style={{ color: uri ? '#fff' : palette.ink }}>
                      {t('photo.choose')}
                    </Text>
                  </Pressable>
                </>
              ) : null}
            </View>
            <Text style={{
              color: uri ? '#fff' : palette.inkSoft,
              fontWeight: '600',
            }}>
              {photos.length ? current + 1 : 0}/{photos.length || 3}
            </Text>
          </View>

          {children}
        </View>
      </View>

      {photos.length > 0 ? (
        <View style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 8,
        }}>
          {photos.map((photo, i) => (
            <Pressable key={photo} onPress={() => setIndex(i)}>
              <Image source={{ uri: photo }} style={{
                width: 42,
                height: 42,
                borderRadius: 9,
                borderWidth: i === current ? 2 : 0,
                borderColor: palette.accent,
                opacity: i === current ? 1 : 0.6,
              }} />
            </Pressable>
          ))}
          <Pressable onPress={() => onDrop(uri)}
            style={{ padding: 10 }}>
            <Text style={{ color: palette.ink, fontSize: 22 }}>
              ×
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

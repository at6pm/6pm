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

  return (
    <View style={{ gap: 10 }}>
      <View style={{
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: palette.chipBg,
        padding: 10,
        gap: 10,
      }}>
        {photos.length > 0 ? (
          <View style={{ height: 140, flexDirection: 'row', gap: 6 }}>
            {photos.map(uri => (
              <View key={uri} style={{
                flex: 1,
                borderRadius: 12,
                overflow: 'hidden',
              }}>
                <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
                <Pressable
                  accessibilityLabel="Xóa ảnh"
                  onPress={() => onDrop(uri)}
                  hitSlop={8}
                  style={{
                    position: 'absolute', right: 5, top: 5,
                    width: 26, height: 26, borderRadius: 13,
                    backgroundColor: 'rgba(0,0,0,.65)',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                  <Text style={{ color: '#fff', fontSize: 18 }}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {photos.length < 3 ? (
            <>
              <Pressable onPress={() => onPick('camera')}
                style={{ flex: 1, padding: 10, alignItems: 'center',
                  backgroundColor: palette.sheet, borderRadius: 12 }}>
                <Text style={{ color: palette.ink, fontWeight: '600' }}>Chụp ảnh</Text>
              </Pressable>
              <Pressable onPress={() => onPick('photos')}
                style={{ flex: 1, padding: 10, alignItems: 'center',
                  backgroundColor: palette.sheet, borderRadius: 12 }}>
                <Text style={{ color: palette.ink, fontWeight: '600' }}>Thư viện</Text>
              </Pressable>
            </>
          ) : null}
          <Text style={{ color: palette.inkSoft }}>{photos.length}/3</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

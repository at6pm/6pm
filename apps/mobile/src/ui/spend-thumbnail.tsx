import { memo, useEffect, useState } from 'react';
import { Image, Platform, type ImageProps } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

import { PHOTO_NAME } from '@6pm/domain';
import { scanCamera } from '../../modules/scan-camera';
import { photoUri } from '../data/device-photo-files';

type ThumbnailSize = 256 | 512;

const pending = new Map<string, Promise<string>>();
let queue: Promise<unknown> = Promise.resolve();

async function thumbnailUri(
  name: string,
  pixels: ThumbnailSize,
): Promise<string> {
  const original = photoUri(name);

  if (
    Platform.OS !== 'ios' ||
    !PHOTO_NAME.test(name) ||
    !scanCamera?.makeThumbnail
  ) {
    return original;
  }

  const source = new File(original);
  if (!source.exists) return original;

  const revision = `${source.modificationTime ?? 0}-${source.size}`;
  const folder = new Directory(
    Paths.cache, 'spend-thumbnails-v2'
  );
  const file = new File(folder, `${pixels}-${revision}-${name}`);

  if (file.exists) return file.uri;

  const key = file.uri;
  const existing = pending.get(key);
  if (existing) return existing;

  const task = queue.then(async () => {
    if (!source.exists) return original;
    if (`${source.modificationTime ?? 0}-${source.size}` !== revision) {
      return original;
    }

    if (!file.exists) {
      await scanCamera?.makeThumbnail?.(
        original, file.uri, pixels
      );
    }
    if (
      !source.exists ||
      `${source.modificationTime ?? 0}-${source.size}` !== revision
    ) {
      if (file.exists) file.delete();
      return original;
    }

    return file.exists ? file.uri : original;
  }).catch(() => original).finally(() => {
    pending.delete(key);
  });

  pending.set(key, task);
  queue = task;
  return task;
}

interface Props extends Omit<ImageProps, 'source'> {
  readonly name: string;
  readonly pixels: ThumbnailSize;
}

export const SpendThumbnail = memo(function SpendThumbnail({
  name,
  pixels,
  onError,
  ...props
}: Props) {
  const original = photoUri(name);
  const key = `${pixels}:${name}`;

  const [loaded, setLoaded] = useState<{
    key: string;
    uri: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    void thumbnailUri(name, pixels).then(
      uri => {
        if (active) setLoaded({ key, uri });
      },
      () => {
        if (active) setLoaded({ key, uri: original });
      },
    );

    return () => { active = false; };
  }, [name, pixels, key, original]);

  const uri = loaded?.key === key ? loaded.uri : null;

  return (
    <Image
      {...props}
      source={uri ? { uri } : undefined}
      onError={event => {
        if (uri && uri !== original) {
          setLoaded({ key, uri: original });
        } else {
          onError?.(event);
        }
      }}
    />
  );
});

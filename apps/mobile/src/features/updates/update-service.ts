export const RELEASE_PAGE =
  'https://github.com/nbhoang100/6pm/releases/latest';

export const SOURCE_URL =
  `${RELEASE_PAGE}/download/spendmate-source.json`;

const BUNDLE_ID = 'com.nbhoang.spendmate';

export interface AppRelease {
  readonly version: string;
  readonly localizedDescription: string;
  readonly downloadURL: string;
  readonly size: number;
}

function versionParts(version: string): number[] | null {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return null;
  const parts = version.split('.').map(Number);
  return parts.every(Number.isSafeInteger) ? parts : null;
}

export function isNewerVersion(
  latest: string,
  current: string,
): boolean {
  const a = versionParts(latest);
  const b = versionParts(current);

  if (!a || !b) return false;

  for (let i = 0; i < 3; i++) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left !== right) return left > right;
  }

  return false;
}

export function parseRelease(data: unknown): AppRelease {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid update source');
  }

  const source = data as {
    apps?: {
      bundleIdentifier?: string;
      versions?: AppRelease[];
    }[];
  };

  const app = source.apps?.find(
    item => item.bundleIdentifier === BUNDLE_ID,
  );

  const release = app?.versions?.[0];

  if (
    !release ||
    typeof release.version !== 'string' ||
    !versionParts(release.version) ||
    typeof release.localizedDescription !== 'string' ||
    typeof release.downloadURL !== 'string' ||
    release.downloadURL !==
      `https://github.com/nbhoang100/6pm/releases/download/spendmate-v${release.version}/SpendMate-${release.version}.ipa` ||
    !Number.isSafeInteger(release.size) ||
    release.size <= 0
  ) {
    throw new Error('Invalid release metadata');
  }

  return release;
}

export async function fetchRelease(): Promise<AppRelease> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(SOURCE_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Update HTTP ${response.status}`);
    }

    return parseRelease(await response.json());
  } finally {
    clearTimeout(timeout);
  }
}

import { describe, expect, it } from '@jest/globals';

import {
  isNewerVersion,
  parseRelease,
} from './update-service';

describe('SpendMate update versions', () => {
  it('detects a major update', () => {
    expect(isNewerVersion('3.0.0', '2.3.0')).toBe(true);
  });

  it('compares numbers rather than strings', () => {
    expect(isNewerVersion('3.10.0', '3.9.0')).toBe(true);
  });

  it('detects a patch update', () => {
    expect(isNewerVersion('3.0.1', '3.0.0')).toBe(true);
  });

  it('ignores the installed version', () => {
    expect(isNewerVersion('3.0.0', '3.0.0')).toBe(false);
  });

  it('rejects older versions', () => {
    expect(isNewerVersion('2.3.0', '3.0.0')).toBe(false);
  });

  it('rejects malformed versions', () => {
    expect(isNewerVersion('latest', '3.0.0')).toBe(false);
    expect(isNewerVersion('4.0.0-beta', '3.0.0')).toBe(false);
  });
});

describe('SpendMate release source', () => {
  const release = {
    version: '3.1.0',
    localizedDescription: 'Improvements',
    downloadURL:
      'https://github.com/nbhoang100/6pm/releases/download/spendmate-v3.1.0/SpendMate-3.1.0.ipa',
    size: 68000000,
  };

  const source = (bundleIdentifier: string, item = release) => ({
    apps: [{ bundleIdentifier, versions: [item] }],
  });

  it('accepts the official SpendMate release', () => {
    expect(
      parseRelease(source('com.nbhoang.spendmate')),
    ).toEqual(release);
  });

  it('rejects a different bundle identifier', () => {
    expect(() => parseRelease(source('other.app'))).toThrow();
  });

  it('rejects an unrelated download URL', () => {
    expect(() =>
      parseRelease(source('com.nbhoang.spendmate', {
        ...release,
        downloadURL: 'https://example.com/app.ipa',
      })),
    ).toThrow();
  });

  it('rejects invalid file sizes', () => {
    expect(() =>
      parseRelease(source('com.nbhoang.spendmate', {
        ...release,
        size: -1,
      })),
    ).toThrow();
  });

  it('rejects an empty source', () => {
    expect(() => parseRelease({})).toThrow();
  });
});

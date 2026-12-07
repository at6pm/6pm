import { z } from 'zod';

import {
  billRowSchema,
  categoryRowSchema,
  closedDayRowSchema,
  importRowSchema,
  merchantRuleRowSchema,
  owedRowSchema,
  PHOTO_NAME,
  potRowSchema,
  spendDirectionSchema,
  spendRowSchema,
  spendSourceSchema,
} from './local-rows';
import type {
  SightingAtKind,
  SightingChannel,
  SightingWhat,
  SightingWitness,
} from '../capture/sighting';

/**
 * End-to-end encrypted backup. The phone seals a snapshot of its database with a random AES-256
 * key that only iCloud Keychain holds, and sends the ciphertext under a token derived from that
 * key. The server stores bytes it can never read and never learns who sent them.
 */

/** Wire format of the sealed envelope. A phone refuses any version it does not know. */
export const BACKUP_FORMAT_VERSION = 1;
/**
 * Format of the snapshot inside the envelope. Bumped when a table or field changes meaning, and
 * when a table is added: the snapshot is a strict object, so a phone that does not know the new
 * table must say "update 6pm" rather than call the backup damaged. A phone reads every version up
 * to its own. Format 4 brought bill kinds and last months, and spends that paid a bill: a phone
 * from before would drop those fields and count each bill payment as spending again. Format 5
 * brought money that came in and bank alerts: a phone from before would count money in as spending.
 * Format 6 brought jars: steady payday amounts and spends taken from a jar: a phone from before
 * would count a jar's spending against the daily number again. Format 7 brought history from
 * other apps' exports: a phone from before would count those lines as spending in this cycle.
 * Format 8 brought the Tết jar and lì xì envelopes: a phone from before would count the Tết jar
 * against the free jars and lose how many envelopes each lì xì held. Format 9 brought who owes
 * the user what: a phone from before would lose every open line. Format 10 brought spends'
 * photos: a phone from before would drop them. Format 11 brought incomes for every kind of earner
 * (the plan's incomes, money in named by its income, what was held back, and what each sender and
 * shop is remembered as): a phone from before would drop the incomes and count the plan's monthly
 * income in full. Requests to be paid (owed lines with a code and a job), the day a tax
 * certificate came, the share a sender holds back, and what each sighting's witness said (its
 * channel, witness, what happened, amount, time, bank code, account, payee, memo and words)
 * arrived in the same format, as optional fields.
 */
export const BACKUP_SNAPSHOT_VERSION = 12;

/** AES-GCM: a 12-byte nonce in front of the ciphertext, a 16-byte tag behind it. */
export const BACKUP_IV_BYTES = 12;
export const BACKUP_TAG_BYTES = 16;
/** The most sealed bytes (nonce + ciphertext + tag) the server keeps for one backup. */
export const BACKUP_MAX_SEALED_BYTES = 6 * 1024 * 1024;

export const BACKUP_TOKEN_HEADER = 'X-Backup-Token';
/** What the server accepts as a backup token: 43 URL-safe characters from a 32-byte hash. */
export const backupTokenPattern = /^[A-Za-z0-9_-]{32,128}$/;

// A flat character class: a pattern that groups by four backtracks per group and overflows the
// regex stack on a multi-megabyte string. The length-multiple-of-four rule is checked apart.
const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/;

/** Bytes a padded base64 string decodes to, without decoding it. Assumes well-formed padding. */
export function base64DecodedLength(text: string): number {
  const padding = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0;
  return (text.length / 4) * 3 - padding;
}

const BACKUP_MAX_BASE64_CHARS = Math.ceil(BACKUP_MAX_SEALED_BYTES / 3) * 4;

/** The request body of the largest sealed backup: its base64 plus the JSON around it. */
export const BACKUP_MAX_BODY_BYTES = BACKUP_MAX_BASE64_CHARS + 64;

/** The sealed snapshot: `data` is base64 of nonce, ciphertext and tag, in that order. */
export const backupEnvelopeSchema = z.strictObject({
  version: z.number().int().min(1).max(255),
  data: z
    .string()
    .max(BACKUP_MAX_BASE64_CHARS)
    .regex(base64Pattern)
    .refine(
      (text) => {
        if (text.length % 4 !== 0) return false;
        const bytes = base64DecodedLength(text);
        return bytes > BACKUP_IV_BYTES + BACKUP_TAG_BYTES && bytes <= BACKUP_MAX_SEALED_BYTES;
      },
      { message: 'Sealed data has the wrong size' },
    ),
});
export type BackupEnvelope = z.infer<typeof backupEnvelopeSchema>;

/** PUT /v1/backup: the request body is a `BackupEnvelope`; the answer says when it was kept. */
export const putBackupResponseSchema = z.object({
  updatedAt: z.string().min(20),
  /** Sealed bytes kept. */
  bytes: z.number().int().positive(),
});
export type PutBackupResponse = z.infer<typeof putBackupResponseSchema>;

/** GET /v1/backup: the envelope exactly as it was sent, and when the server kept it. */
export const getBackupResponseSchema = z.object({
  envelope: backupEnvelopeSchema,
  updatedAt: z.string().min(20),
});
export type GetBackupResponse = z.infer<typeof getBackupResponseSchema>;

export const deleteBackupResponseSchema = z.object({ deleted: z.literal(true) });

/**
 * The settings rows a backup carries, by key. Each value is the stored text (JSON for plan, look
 * and wallets; a language 6pm speaks, such as 'en', 'vi' or 'ja'), so the readers that already check them on every launch
 * stay the only ones that know their shapes. Everything else in `settings` is this phone's own and is never sent: what the
 * store said about purchases, and where backup itself stands.
 */
export const BACKUP_SETTING_KEYS = ['plan', 'wallets', 'look', 'language'] as const;
export type BackupSettingKey = (typeof BACKUP_SETTING_KEYS)[number];

const settingText = z.string().max(100_000).optional();

/** Each set is whole for its type: a value added there must be added here, or this fails to build. */
const SIGHTING_CHANNELS = {
  alert: true,
  email: true,
  shared: true,
  receiptPhoto: true,
  qr: true,
  wallet: true,
  typed: true,
  voice: true,
  cash: true,
  import: true,
} as const satisfies Record<SightingChannel, true>;
const SIGHTING_WITNESSES = {
  bank: true,
  wallet: true,
  shop: true,
  person: true,
} as const satisfies Record<SightingWitness['kind'], true>;
const SIGHTING_WHATS = {
  payment: true,
  incoming: true,
  refund: true,
  reversal: true,
  failed: true,
  ownTransfer: true,
} as const satisfies Record<SightingWhat, true>;
const SIGHTING_AT_KINDS = {
  printed: true,
  delivered: true,
  sent: true,
  now: true,
} as const satisfies Record<SightingAtKind, true>;

const keysOf = <K extends string>(set: Readonly<Record<K, true>>) =>
  Object.keys(set) as [K, ...K[]];

/** A text a sighting keeps from its witness, absent when the witness did not say it. */
const sightingText = z.string().nullable().optional();

export const spendSightingRowSchema = z.object({
  spendId: z.string().min(1),
  source: spendSourceSchema,
  seenAt: z.string().min(20),
  detail: z.string().nullable(),
  /** The capture it came from; absent in backups taken before sightings kept it. */
  captureId: z.string().nullable().optional(),
  /**
   * What the witness said (`CaptureSighting`), each absent when it did not say it and in backups
   * taken before sightings kept it; such a sighting comes back as one kept before.
   */
  channel: z.enum(keysOf(SIGHTING_CHANNELS)).nullable().optional(),
  witnessKind: z.enum(keysOf(SIGHTING_WITNESSES)).nullable().optional(),
  witnessName: sightingText,
  what: z.enum(keysOf(SIGHTING_WHATS)).nullable().optional(),
  /** In minor units of `currency`, as the witness gave it. */
  amount: z.number().int().nullable().optional(),
  currency: sightingText,
  direction: spendDirectionSchema.nullable().optional(),
  atKind: z.enum(keysOf(SIGHTING_AT_KINDS)).nullable().optional(),
  reference: sightingText,
  accountTail: sightingText,
  bank: sightingText,
  payee: sightingText,
  memo: sightingText,
  words: sightingText,
});
export type SpendSightingRow = z.infer<typeof spendSightingRowSchema>;

/** `opening` (what a pot held before 6pm) arrived with snapshot format 3. */
export const potMoveRowSchema = z.object({
  id: z.string().min(1),
  potId: z.string().min(1),
  amount: z.number().int(),
  kind: z.enum(['setAside', 'topUp', 'spent', 'opening']),
  cycle: z.string().min(1),
  at: z.string().min(20),
});
export type PotMoveRow = z.infer<typeof potMoveRowSchema>;

/**
 * Money this phone's person put into a Budget together pot, from `together_moves`. It is kept in
 * the home currency and counts like a top-up in its pay cycle, so it has to come back with the
 * rest or the daily number rises after a restore.
 */
export const togetherMoveRowSchema = z.object({
  id: z.string().min(1),
  potId: z.string().min(1),
  potName: z.string(),
  amount: z.number().int().positive(),
  cycle: z.string().min(1),
  at: z.string().min(20),
});
export type TogetherMoveRow = z.infer<typeof togetherMoveRowSchema>;

/** The most a kept photo can be in a backup: the phone keeps them at about 300 KB. */
export const BACKUP_PHOTO_MAX_BYTES = 600_000;
const BACKUP_PHOTO_MAX_CHARS = Math.ceil(BACKUP_PHOTO_MAX_BYTES / 3) * 4;

/** A spend's photo, sealed with the rest: its file name and its JPEG, base64. */
export const backupPhotoSchema = z.strictObject({
  name: z.string().regex(PHOTO_NAME),
  jpeg: z
    .string()
    .min(4)
    .max(BACKUP_PHOTO_MAX_CHARS)
    .regex(base64Pattern)
    .refine((text) => text.length % 4 === 0, { message: 'A photo is not whole base64' }),
});
export type BackupPhoto = z.infer<typeof backupPhotoSchema>;

/**
 * What is left of the sealed cap for photos, so the rest of the backup never stops fitting: a
 * margin for the encryption and anything written while the backup is taken.
 */
export const BACKUP_PHOTO_MARGIN_BYTES = 256 * 1024;

/** The bytes one photo adds to the snapshot's JSON: its base64, its name and the keys around them. */
export function backupPhotoBytes(photo: { readonly name: string; readonly jpegBytes: number }) {
  return Math.ceil(photo.jpegBytes / 3) * 4 + photo.name.length + 24;
}

/**
 * The photos a backup carries: the newest first, as many as fit beside everything else under the
 * sealed cap. A photo that does not fit stays on the phone only; a smaller, older one after it can
 * still go. `restBytes` is the snapshot's JSON without photos.
 */
export function photosThatFit<P extends { readonly name: string; readonly jpegBytes: number }>(
  newestFirst: readonly P[],
  restBytes: number,
  cap: number = BACKUP_MAX_SEALED_BYTES,
): P[] {
  let room = cap - BACKUP_PHOTO_MARGIN_BYTES - restBytes;
  const carried: P[] = [];
  for (const photo of newestFirst) {
    if (photo.jpegBytes > BACKUP_PHOTO_MAX_BYTES) continue;
    const bytes = backupPhotoBytes(photo);
    if (bytes > room) continue;
    room -= bytes;
    carried.push(photo);
  }
  return carried;
}

/**
 * Everything the app keeps, as plain JSON. Rows are exactly the rows of the phone's database, so
 * a restore puts back what was there. Spend sightings come from `spend_sightings` and have no
 * contract elsewhere; the field names here are the camel-case of its columns.
 */
export const backupSnapshotSchema = z.strictObject({
  version: z.number().int().min(1).max(BACKUP_SNAPSHOT_VERSION),
  /** When the phone took it, ISO 8601 UTC. */
  takenAt: z.string().min(20),
  settings: z.strictObject({
    plan: settingText,
    wallets: settingText,
    look: settingText,
    language: settingText,
  }),
  categories: z.array(categoryRowSchema),
  spends: z.array(spendRowSchema),
  spendSightings: z.array(spendSightingRowSchema),
  merchantRules: z.array(merchantRuleRowSchema),
  bills: z.array(billRowSchema),
  pots: z.array(potRowSchema),
  potMoves: z.array(potMoveRowSchema),
  /** Absent in backups taken before Budget together history was carried. */
  togetherMoves: z.array(togetherMoveRowSchema).optional(),
  /** Absent in backups taken before history could be brought in. */
  imports: z.array(importRowSchema).optional(),
  /** Absent in backups taken before splits kept who owes what. */
  owed: z.array(owedRowSchema).optional(),
  closedDays: z.array(closedDayRowSchema),
  /**
   * Spends' photos, the newest that fit (`photosThatFit`). Absent in backups taken before spends
   * kept photos; a spend whose photo is not here comes back without one.
   */
  photos: z.array(backupPhotoSchema).optional(),
  /** Ordered photo links, introduced in snapshot format 12. */
  spendPhotos: z.array(z.strictObject({
    spendId: z.string().min(1),
    name: z.string().regex(PHOTO_NAME),
    sort: z.number().int().nonnegative(),
  })).optional(),
});
export type BackupSnapshot = z.infer<typeof backupSnapshotSchema>;

/**
 * What "284 items" counts: the things a person made and would miss. Sightings and pot moves are
 * detail of a spend and a pot, so they are not counted twice.
 */
export function backupItemCount(snapshot: BackupSnapshot): number {
  return (
    snapshot.spends.length +
    snapshot.bills.length +
    snapshot.pots.length +
    snapshot.closedDays.length +
    snapshot.categories.length +
    snapshot.merchantRules.length
  );
}

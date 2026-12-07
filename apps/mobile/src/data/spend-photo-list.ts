import { PHOTO_NAME } from '@6pm/domain';

import type { SqlDatabase } from './table';

export interface SpendPhotoRow {
  readonly spend_id: string;
  readonly name: string;
  readonly sort: number;
}

/** Reads every photo of a spend, including its legacy cover. */
export async function readSpendPhotos(
  db: SqlDatabase,
  spendId: string,
): Promise<string[]> {
  const rows = await db.getAllAsync<SpendPhotoRow>(
    `SELECT spend_id, name, sort
     FROM spend_photos
     WHERE spend_id = ?
     ORDER BY sort, name`,
    [spendId],
  );

  const [spend] = await db.getAllAsync<{
    photo: string | null;
  }>(
    'SELECT photo FROM spends WHERE id = ?',
    [spendId],
  );

  const names = [
    ...(spend?.photo ? [spend.photo] : []),
    ...rows.map((row) => row.name),
  ];

  return [...new Set(names)].filter((name) =>
    PHOTO_NAME.test(name),
  );
}


/** Replaces the ordered photo list inside the caller's transaction. */
export async function writeSpendPhotos(
  db: SqlDatabase,
  spendId: string,
  names: readonly string[],
): Promise<void> {
  await db.runAsync(
    'DELETE FROM spend_photos WHERE spend_id = ?',
    [spendId],
  );

  const valid = [...new Set(names)].filter((name) =>
    PHOTO_NAME.test(name),
  );

  for (const [sort, name] of valid.entries()) {
    await db.runAsync(
      'INSERT INTO spend_photos (spend_id, name, sort) VALUES (?, ?, ?)',
      [spendId, name, sort],
    );
  }
}

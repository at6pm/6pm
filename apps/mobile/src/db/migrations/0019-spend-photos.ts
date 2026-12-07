/**
 * SpendMate supports multiple photos per transaction.
 * Existing photos are preserved as the first photo.
 */
export const sql = `
  CREATE TABLE spend_photos (
    spend_id TEXT NOT NULL,
    name TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (spend_id, name),
    FOREIGN KEY (spend_id) REFERENCES spends(id) ON DELETE CASCADE
  );

  CREATE INDEX spend_photos_order
    ON spend_photos (spend_id, sort);

  INSERT INTO spend_photos (spend_id, name, sort)
    SELECT id, photo, 0
    FROM spends
    WHERE photo IS NOT NULL
      AND photo != ''
      AND status != 'deleted';
`;

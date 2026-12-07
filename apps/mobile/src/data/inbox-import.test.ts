import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { heardAlertId, type InboxItem, type InboxSpend } from '@6pm/domain';

import { openMemoryDb } from '../features/backup/test/memory-db';
import { importInbox, type InboxImportDeps } from './inbox-import';
import { moneyActions } from './money-actions';
import { createMoneyStore, type MoneyStore } from './money-store';
import { DEFAULT_PLAN, writePlan } from './plan-settings';
import { createSpendPhotos } from './spend-photos';
import { memoryPhotoFiles } from '../features/backup/test/memory-photos';

jest.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }));

const TODAY = '2026-10-11';

/** An inbox held in memory, as the App Group folder would hold it. */
function memoryInbox(items: readonly (InboxItem | string)[]) {
  const files = new Map(
    items.map((item, i) => [`f${i}`, typeof item === 'string' ? item : JSON.stringify(item)]),
  );
  return {
    files,
    readInbox: () => Promise.resolve([...files].map(([id, json]) => ({ id, json }))),
    removeInbox: (ids: readonly string[]) => {
      for (const id of ids) files.delete(id);
      return Promise.resolve();
    },
  };
}

const tap = (over: Partial<InboxSpend> = {}): InboxSpend => ({
  v: 1,
  id: crypto.randomUUID(),
  kind: 'spend',
  source: 'applePay',
  status: 'caught',
  at: new Date(2026, 9, 11, 12, 30).toISOString(),
  amount: 45_000,
  merchant: 'Phở Hòa',
  categoryId: null,
  ...over,
});

describe('importInbox', () => {
  let store: MoneyStore;
  let actions: ReturnType<typeof moneyActions>;
  let report: jest.Mock<(message: string) => void>;

  beforeEach(async () => {
    const db = openMemoryDb();
    store = createMoneyStore(db, TODAY);
    await writePlan(db, { ...DEFAULT_PLAN, income: 20_000_000, startedOn: '2026-10-01' });
    for (const [i, id] of ['food', 'drinks', 'shopping'].entries()) {
      await store.tables.categories.put({
        id,
        name: id,
        icon: 'restaurant',
        hue: 40,
        countsDaily: true,
        sort: i,
        archivedAt: null,
      });
    }
    await store.load(TODAY);
    actions = moneyActions(store);
    report = jest.fn<(message: string) => void>();
  });

  const run = (
    inbox: ReturnType<typeof memoryInbox>,
    enrich?: InboxImportDeps['enrich'],
    home?: string,
  ) =>
    importInbox({
      store,
      actions,
      inbox,
      report,
      enrich: enrich ?? ((item) => Promise.resolve(item)),
      ...(home ? { home } : {}),
    });

  it('saves a capture under its own id and removes the file', async () => {
    const item = tap();
    const inbox = memoryInbox([item]);
    expect(await run(inbox)).toEqual({ saved: 1, removed: 1 });
    expect(inbox.files.size).toBe(0);
    const row = await store.tables.spends.get(item.id);
    expect(row).toMatchObject({ amount: 45_000, source: 'applePay', status: 'caught', day: TODAY });
  });

  it('keeps the photo left beside a capture, and a payment seen again keeps its first', async () => {
    const folder = memoryPhotoFiles();
    actions = moneyActions(store, createSpendPhotos(folder));
    const keepPhoto = (from: string, to: string) => folder.keep(from, to);
    const shared = tap({ source: 'shared', merchant: 'Circle K', amount: 120_000 });
    const files = memoryInbox([shared]);
    const inbox = {
      ...files,
      readInbox: async () =>
        (await files.readInbox()).map((file) => ({ ...file, photo: 'file:///group/inbox/a.jpg' })),
    };
    await importInbox({
      store,
      actions,
      inbox,
      report,
      enrich: (item) => Promise.resolve(item),
      keepPhoto,
    });
    const first = (await store.tables.spends.get(shared.id))?.photo ?? null;
    expect(first).not.toBeNull();
    expect(folder.files.get(first ?? '')).toBe(
      Buffer.from('file:///group/inbox/a.jpg').toString('base64'),
    );

    // The same payment caught again by its alert, with another photo: the first one stays.
    const again = memoryInbox([tap({ source: 'alert', merchant: 'CIRCLE K', amount: 120_000 })]);
    await importInbox({
      store,
      actions,
      inbox: {
        ...again,
        readInbox: async () =>
          (await again.readInbox()).map((file) => ({
            ...file,
            photo: 'file:///group/inbox/b.jpg',
          })),
      },
      report,
      enrich: (item) => Promise.resolve(item),
      keepPhoto,
    });
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
    expect((await store.tables.spends.get(shared.id))?.photo).toBe(first);
    expect(folder.names()).toEqual([first]);
  });

  it('marks a bill’s payment as paying the bill the moment it lands, paid from its wallet', async () => {
    await store.tables.bills.put({
      id: 'power',
      name: 'Điện nước',
      icon: 'bolt',
      hue: 50,
      amount: 600_000,
      dueDay: 3,
      paidCycle: null,
      sort: 0,
      archivedAt: null,
      kind: 'other',
      lastMonth: null,
      paidAmount: null,
      askedCycle: null,
    });
    await store.load(TODAY);
    const item = tap({
      source: 'alert',
      amount: 727_428,
      merchant: 'Điện lực Hồ Chí Minh',
      receipt: { bank: 'MoMo', namingLines: [] },
      direction: 'out',
    });
    await run(memoryInbox([item]));
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      paysBill: 'power',
      wallet: 'MoMo',
      status: 'caught',
    });
    expect(store.getSnapshot().bills[0]).toMatchObject({ paidAmount: 727_428, askedCycle: null });
  });

  it('changes nothing when the same file is imported again', async () => {
    const item = tap();
    await run(memoryInbox([item]));
    expect(await run(memoryInbox([item]))).toEqual({ saved: 0, removed: 1 });
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('keeps one spend when Wallet reports the same tap twice', async () => {
    const first = tap();
    const again = tap({ at: new Date(Date.parse(first.at) + 30_000).toISOString() });
    await run(memoryInbox([first, again]));
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('keeps one spend when the same receipt is shared twice', async () => {
    const receipt = { bank: 'Vietcombank', code: 'FT26285ABC', namingLines: [] };
    const first = tap({ source: 'shared', receipt });
    const again = tap({ source: 'shared', receipt, at: new Date(2026, 9, 11, 14).toISOString() });
    await run(memoryInbox([first, again]));
    const rows = store.getSnapshot().cycleSpends;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.detail).toBe('Vietcombank · FT26285ABC');
  });

  it('merges a shared receipt into the QR payment it was, and a second import is a no-op', async () => {
    const qr = await actions.addSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'PHO HOA',
      source: 'qr',
      status: 'pending',
      at: new Date(2026, 9, 11, 12, 29),
    });
    const shared = tap({ source: 'shared' });
    await run(memoryInbox([shared]));
    await run(memoryInbox([shared]));
    expect(store.getSnapshot().cycleSpends.map((s) => s.id)).toEqual([qr.id]);
    expect(await actions.sightings(qr.id)).toHaveLength(2);
  });

  it('saves a shared foreign receipt in đồng with its own amount and rate', async () => {
    const item = tap({
      source: 'shared',
      at: new Date().toISOString(),
      amount: 1_341_634,
      foreign: { currency: 'SGD', amount: '68.80', rate: '19500.5' },
    });
    await run(memoryInbox([item]));
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      amount: 1_341_634,
      foreignAmount: { currency: 'SGD', amount: 68.8, rate: 19_500.5 },
    });
  });

  it('keeps a guessed currency marked on the saved spend', async () => {
    const guessed = tap({ source: 'shared', amount: 368_160, currencyGuessed: true });
    const printed = tap({ source: 'shared', amount: 101_500, at: new Date().toISOString() });
    await run(memoryInbox([guessed, printed]));
    expect((await store.tables.spends.get(guessed.id))?.currencyGuessed).toBe(true);
    expect((await store.tables.spends.get(printed.id))?.currencyGuessed).toBe(false);
  });

  it('files under the rule for the merchant when the extension named no category', async () => {
    await actions.rememberMerchant('Phở Hòa', 'shopping');
    const item = tap();
    await run(memoryInbox([item]));
    expect((await store.tables.spends.get(item.id))?.categoryId).toBe('shopping');
  });

  it('files a capture made after midnight under the money day it happened on', async () => {
    const item = tap({ at: new Date(2026, 9, 12, 1, 15).toISOString() });
    await run(memoryInbox([item]));
    expect((await store.tables.spends.get(item.id))?.day).toBe('2026-10-12');
  });

  it('names a shared receipt through enrich, and only a shared one', async () => {
    const enrich = jest.fn((item: InboxSpend) => Promise.resolve({ ...item, merchant: 'Phở Hòa' }));
    const shared = tap({ source: 'shared', merchant: '' });
    await run(memoryInbox([shared, tap({ amount: 20_000 })]), enrich);
    expect(enrich).toHaveBeenCalledTimes(1);
    expect((await store.tables.spends.get(shared.id))?.merchant).toBe('Phở Hòa');
  });

  it('drops an unreadable file and an unknown version without saying what was in it', async () => {
    const inbox = memoryInbox(['{not json', JSON.stringify({ ...tap(), v: 2 })]);
    expect(await run(inbox)).toEqual({ saved: 0, removed: 2 });
    expect(report).toHaveBeenCalledTimes(2);
    expect(String(report.mock.calls[0]?.[0])).not.toContain('not json');
  });

  it('marks a waiting payment kept when Paid was tapped, and leaves an answered one', async () => {
    const waiting = await actions.addSpend({
      amount: 55_000,
      categoryId: 'food',
      merchant: 'Cơm tấm',
      source: 'qr',
      status: 'pending',
    });
    const paid = { v: 1 as const, id: crypto.randomUUID(), kind: 'paid' as const, at: tap().at };
    await run(memoryInbox([{ ...paid, spendId: waiting.id }]));
    expect((await store.tables.spends.get(waiting.id))?.status).toBe('kept');

    await actions.setStatus(waiting.id, 'skipped');
    await run(memoryInbox([{ ...paid, id: crypto.randomUUID(), spendId: waiting.id }]));
    expect((await store.tables.spends.get(waiting.id))?.status).toBe('skipped');
  });

  it('saves an amount the source could not read as 0, waiting for the close', async () => {
    const item = tap({ source: 'voice', status: 'kept', amount: null, merchant: '' });
    await run(memoryInbox([item]));
    expect(await store.tables.spends.get(item.id)).toMatchObject({ amount: 0, status: 'caught' });
  });

  it('saves a dollar capture in dollars on a phone counting them', async () => {
    const item = tap({ amount: 350, currency: 'USD' });
    await run(memoryInbox([item]), undefined, 'USD');
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      amount: 350,
      foreignAmount: null,
    });
  });

  it('keeps a đồng capture from before as a foreign amount waiting for its rate', async () => {
    const item = tap();
    await run(memoryInbox([item]), undefined, 'USD');
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      amount: 0,
      status: 'caught',
      foreignAmount: { currency: 'VND', amount: 45_000, rate: 0 },
    });
  });
});

describe('importInbox: bank alerts', () => {
  let store: MoneyStore;
  let actions: ReturnType<typeof moneyActions>;

  beforeEach(async () => {
    const db = openMemoryDb();
    store = createMoneyStore(db, TODAY);
    await writePlan(db, { ...DEFAULT_PLAN, income: 20_000_000, startedOn: '2026-10-01' });
    await store.tables.categories.put({
      id: 'food',
      name: 'food',
      icon: 'restaurant',
      hue: 40,
      countsDaily: true,
      sort: 0,
      archivedAt: null,
    });
    await store.load(TODAY);
    actions = moneyActions(store);
  });

  const run = (items: readonly InboxItem[]) =>
    importInbox({
      store,
      actions,
      inbox: memoryInbox(items),
      report: () => undefined,
      enrich: (item) => Promise.resolve(item),
    });

  const at = (minutes: number) => new Date(2026, 9, 11, 12, 30 + minutes).toISOString();

  const alert = (over: Partial<InboxSpend> = {}): InboxSpend =>
    tap({
      source: 'alert',
      merchant: 'PHO HOA',
      receipt: { bank: 'MB Bank', namingLines: [], memo: 'Thanh toan QR PHO HOA' },
      direction: 'out',
      ...over,
    });

  it('saves money out from an alert as caught, with its bank and memo', async () => {
    const item = alert();
    await run([item]);
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      source: 'alert',
      status: 'caught',
      amount: 45_000,
      detail: 'MB Bank',
      memo: 'Thanh toan QR PHO HOA',
      // Spending is stored as no direction, as every row from before money in.
      direction: null,
    });
  });

  it('saves money in from an alert as money in, caught for the close', async () => {
    const item = alert({ amount: 2_000_000, merchant: 'LUONG T10', direction: 'in' });
    await run([item]);
    expect(await store.tables.spends.get(item.id)).toMatchObject({
      status: 'caught',
      amount: 2_000_000,
      direction: 'in',
    });
  });

  const kept = (spendId: string): InboxItem => ({
    v: 1,
    id: crypto.randomUUID(),
    kind: 'kept',
    spendId,
    at: at(5),
  });

  it('keeps an alert confirmed from its notification, in the same run or a later one', async () => {
    const first = alert({ at: at(0) });
    await run([first, kept(first.id)]);
    expect((await store.tables.spends.get(first.id))?.status).toBe('kept');

    const second = alert({ at: at(30), amount: 60_000 });
    await run([second]);
    await run([kept(second.id)]);
    expect((await store.tables.spends.get(second.id))?.status).toBe('kept');
  });

  it('keeps the payment a confirmed alert merged into, and leaves an answered one', async () => {
    const paid = tap({ at: at(0) });
    const heard = alert({ at: at(1) });
    await run([paid, heard]);
    await run([kept(heard.id)]);
    expect((await store.tables.spends.get(paid.id))?.status).toBe('kept');

    const other = alert({ at: at(60), amount: 70_000 });
    await run([other]);
    await actions.setStatus(other.id, 'skipped');
    await run([kept(other.id)]);
    expect((await store.tables.spends.get(other.id))?.status).toBe('skipped');
  });

  it('merges an alert, an Apple Pay tap and a receipt email of one payment into one spend', async () => {
    const paid = tap({ at: at(0) });
    await run([paid]);
    await actions.captureSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'Phở Hòa',
      source: 'email',
      status: 'caught',
      detail: 'no-reply@mbbank.com.vn',
      at: new Date(at(2)),
    });
    await run([alert({ at: at(1) })]);
    const rows = store.getSnapshot().cycleSpends;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: paid.id, source: 'applePay', merchant: 'Phở Hòa' });
    const trail = await store.db.getAllAsync<{ source: string }>(
      'SELECT source FROM spend_sightings WHERE spend_id = ? ORDER BY seen_at',
      [paid.id],
    );
    expect(trail.map((s) => s.source)).toEqual(['applePay', 'alert', 'email']);
  });

  it('never merges money in with a spend of the same amount', async () => {
    await run([tap({ at: at(0) })]);
    await run([alert({ at: at(1), direction: 'in' })]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(2);
  });

  it('imports the same alert once', async () => {
    const item = alert();
    await run([item]);
    await run([item]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  const notice = (balance: string) => ({
    app: 'MB Bank',
    body: `TK 0123xxx456|GD: -45,000VND 11/10/26 12:30|SD: ${balance}VND|ND: Thanh toan QR PHO HOA`,
  });
  const heard = (balance: string, ms: number) =>
    alert({
      id: heardAlertId(notice(balance), crypto.randomUUID()),
      at: new Date(new Date(2026, 9, 11, 12, 30, 21, 374).getTime() + ms).toISOString(),
    });

  it('keeps one spend when one notification is caught twice, a minute apart', async () => {
    await run([heard('1,234,567', 0), heard('1,234,567', 61_000)]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
    // Caught again on a later open, it is still the one already saved.
    await run([heard('1,234,567', 30_000)]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('keeps two payments of the same amount a moment apart, told apart by the balance', async () => {
    await run([heard('1,234,567', 0), heard('1,189,567', 20_000)]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(2);
  });

  it('knows an alert caught twice before ids carried a fingerprint, by its instant', async () => {
    const delivered = new Date(2026, 9, 11, 12, 30, 21, 374).toISOString();
    await run([alert({ at: delivered }), alert({ at: delivered })]);
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('adds no second sighting when an alert merged into an email comes again', async () => {
    const emailed = await actions.addSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'Phở Hòa',
      source: 'email',
      status: 'caught',
      detail: 'mbebanking@mbbank.com.vn',
      at: new Date(2026, 9, 11, 12, 30, 5),
    });
    await run([heard('1,234,567', 0)]);
    await run([heard('1,234,567', 45_000)]);
    expect(store.getSnapshot().cycleSpends.map((s) => s.id)).toEqual([emailed.id]);
    const trail = await actions.sightings(emailed.id);
    expect(trail.map((s) => s.source)).toEqual(['email', 'alert']);
  });

  const transfer = (bank: string, direction: 'in' | 'out', seconds: number) =>
    alert({
      merchant: 'TRAN VAN AN chuyen tien',
      amount: 1_000_000,
      receipt: { bank, namingLines: [] },
      direction,
      at: new Date(2026, 9, 11, 15, 23, seconds).toISOString(),
    });
  const statuses = () =>
    store
      .getSnapshot()
      .cycleSpends.map((s) => s.status)
      .sort();

  it('sets aside money moved between two of the person’s own banks, either order', async () => {
    await run([transfer('MB Bank', 'out', 0), transfer('Techcombank', 'in', 5)]);
    // Both sides are one row that counts as nothing.
    expect(statuses()).toEqual(['skipped']);
    const rows = store.getSnapshot().cycleSpends;
    expect(rows.every((s) => s.previousStatus === 'caught')).toBe(true);
  });

  it('pairs the second alert on a later open too, in money-in-first order', async () => {
    await run([transfer('Techcombank', 'in', 0)]);
    await run([transfer('MB Bank', 'out', 30)]);
    expect(statuses()).toEqual(['skipped']);
  });

  it('keeps both when the alerts are a minute and a second apart', async () => {
    await run([transfer('MB Bank', 'out', 0), transfer('Techcombank', 'in', 61)]);
    expect(statuses()).toEqual(['caught', 'caught']);
  });

  it('reads one bank’s money out and the same back within a minute as a reversal', async () => {
    await run([transfer('MB Bank', 'out', 0), transfer('MB Bank', 'in', 5)]);
    expect(statuses()).toEqual([]);
  });

  it('never changes an alert the user already kept', async () => {
    const first = transfer('MB Bank', 'out', 0);
    await run([first]);
    await actions.setStatus(first.id, 'kept');
    await run([transfer('Techcombank', 'in', 5)]);
    expect(statuses()).toEqual(['caught', 'kept']);
  });

  it('names a payment by the email’s payee and category when the alert came first', async () => {
    await store.tables.categories.put({
      id: 'shopping',
      name: 'shopping',
      icon: 'bag',
      hue: 200,
      countsDaily: true,
      sort: 1,
      archivedAt: null,
    });
    await store.load(TODAY);
    const memo = { bank: 'MB Bank', namingLines: [], memo: 'Techcombank QR' };
    const first = alert({ merchant: 'Techcombank QR', receipt: memo, at: at(0) });
    await run([first]);
    await actions.captureSpend({
      amount: 45_000,
      categoryId: 'shopping',
      merchant: 'CONG TY TNHH VONG TRON DO',
      source: 'email',
      status: 'caught',
      detail: 'mbebanking@mbbank.com.vn',
      at: new Date(at(1)),
    });
    const rows = store.getSnapshot().cycleSpends;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: first.id,
      source: 'alert',
      merchant: 'CONG TY TNHH VONG TRON DO',
      categoryId: 'shopping',
    });
  });
});

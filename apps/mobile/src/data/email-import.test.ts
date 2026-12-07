import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { EmailCapture } from '@6pm/domain';

import { openMemoryDb } from '../features/backup/test/memory-db';
import { importEmailCaptures, type EmailCaptureSource } from './email-import';
import { moneyActions } from './money-actions';
import { createMoneyStore, type MoneyStore } from './money-store';
import { DEFAULT_PLAN, writePlan } from './plan-settings';

jest.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }));

const TODAY = '2026-10-11';

/** The server's waiting receipts, held in memory. */
function server(captures: EmailCapture[]) {
  const waiting = new Map(captures.map((c) => [c.id, c]));
  const acked: string[][] = [];
  const source: EmailCaptureSource & { failAck?: boolean } = {
    fetch: () => Promise.resolve([...waiting.values()]),
    ack: (ids) => {
      if (source.failAck) return Promise.reject(new Error('offline'));
      acked.push([...ids]);
      for (const id of ids) waiting.delete(id);
      return Promise.resolve();
    },
  };
  return { source, waiting, acked };
}

const receipt = (over: Partial<EmailCapture> = {}): EmailCapture => ({
  id: 'Zm9vYmFyYmF6cXV4MDEyMzQ1Njc4OWFi',
  amount: 38_000,
  merchant: 'Grab',
  at: new Date(2026, 9, 11, 13, 30).toISOString(),
  from: 'no-reply@grab.com',
  bank: null,
  code: null,
  ...over,
});

describe('importEmailCaptures', () => {
  let store: MoneyStore;
  let actions: ReturnType<typeof moneyActions>;

  beforeEach(async () => {
    const db = openMemoryDb();
    store = createMoneyStore(db, TODAY);
    await writePlan(db, { ...DEFAULT_PLAN, income: 20_000_000, startedOn: '2026-10-01' });
    for (const [i, id] of ['food', 'transport', 'shopping'].entries()) {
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
  });

  const run = (source: EmailCaptureSource) => importEmailCaptures({ store, actions, source });

  it('saves a receipt as an emailed spend waiting for the close, then acknowledges it', async () => {
    const { source, waiting, acked } = server([receipt()]);
    expect(await run(source)).toEqual({ saved: 1, acknowledged: 1 });
    expect(acked).toEqual([[receipt().id]]);
    expect(waiting.size).toBe(0);
    expect(await store.tables.spends.get(receipt().id)).toMatchObject({
      amount: 38_000,
      merchant: 'Grab',
      source: 'email',
      status: 'caught',
      detail: 'no-reply@grab.com',
      day: TODAY,
      categoryId: 'transport',
    });
  });

  it('saves money that came in as money in, a refund marked for the close to ask about', async () => {
    const pay = receipt({
      id: 'cGF5cmVjZWlwdDAxMjM0NTY3ODlhYmNk',
      kind: 'incoming',
      merchant: 'Mây Xanh JSC',
      amount: 19_500_000,
    });
    const back = receipt({ id: 'cmVmdW5kcmVjZWlwdDAxMjM0NTY3ODk', kind: 'refund', amount: 38_000 });
    await run(server([pay, back, receipt()]).source);
    expect(await store.tables.spends.get(pay.id)).toMatchObject({
      direction: 'in',
      moneyIn: null,
      status: 'caught',
    });
    expect(await store.tables.spends.get(back.id)).toMatchObject({
      direction: 'in',
      moneyIn: 'refund',
    });
    expect((await store.tables.spends.get(receipt().id))?.direction ?? null).toBeNull();
  });

  it('files a receipt paid after midnight on the same calendar day', async () => {
    const late = receipt({ at: new Date(2026, 9, 11, 2, 15).toISOString() });
    await run(server([late]).source);
    expect((await store.tables.spends.get(late.id))?.day).toBe('2026-10-11');
  });

  it('keeps the transfer’s memo apart from the user’s note, and a capture before memos had none', async () => {
    const card = receipt({ merchant: 'NGUYEN VAN AN', memo: 'Thanh toan the tin dung' });
    await run(server([card, receipt({ id: 'b2xkZXJyZWNlaXB0MDEyMzQ1Njc4OQ' })]).source);
    expect(await store.tables.spends.get(card.id)).toMatchObject({
      memo: 'Thanh toan the tin dung',
      note: null,
    });
    expect((await store.tables.spends.get('b2xkZXJyZWNlaXB0MDEyMzQ1Njc4OQ'))?.memo).toBeNull();
  });

  it('files under the merchant’s rule when there is one', async () => {
    await actions.rememberMerchant('Grab', 'shopping');
    await run(server([receipt()]).source);
    expect((await store.tables.spends.get(receipt().id))?.categoryId).toBe('shopping');
  });

  it('files under what the server read it was for, ahead of the merchant’s name', async () => {
    await run(server([receipt({ merchant: 'Grab', category: 'food' })]).source);
    expect((await store.tables.spends.get(receipt().id))?.categoryId).toBe('food');
  });

  it('keeps a card charge in dollars as a foreign amount waiting for its rate', async () => {
    await run(server([receipt({ amount: 9_900, currency: 'USD', merchant: 'Apple' })]).source);
    expect(await store.tables.spends.get(receipt().id)).toMatchObject({
      amount: 0,
      foreignAmount: { currency: 'USD', amount: 99 },
    });
  });

  it('prices a charge abroad as soon as it is saved, and asks for no pricing in đồng', async () => {
    const priceWaiting = jest.fn(() => Promise.resolve(1));
    await importEmailCaptures({ store, actions, source: server([receipt()]).source, priceWaiting });
    expect(priceWaiting).not.toHaveBeenCalled();
    const dollars = receipt({
      id: 'ZG9sbGFyLWNoYXJnZS0wMDAwMDAwMDAw',
      amount: 1_000,
      currency: 'USD',
    });
    await importEmailCaptures({ store, actions, source: server([dollars]).source, priceWaiting });
    expect(priceWaiting).toHaveBeenCalledTimes(1);
  });

  it('makes one spend of the bank’s alert and its email sent ten minutes after it', async () => {
    const alerted = await actions.captureSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'PHO HOA',
      source: 'alert',
      status: 'caught',
      detail: 'MB Bank',
      at: new Date(2026, 9, 11, 12, 30),
    });
    const late = receipt({
      amount: 45_000,
      merchant: '',
      from: 'mbbank@mbbank.com.vn',
      at: new Date(2026, 9, 11, 12, 40).toISOString(),
    });
    await run(server([late]).source);
    expect(store.getSnapshot().cycleSpends.map((s) => s.id)).toEqual([alerted.row.id]);
  });

  it('keeps the bank’s second email apart from a payment it already told of', async () => {
    const tapped = await actions.captureSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'Highlands',
      source: 'applePay',
      status: 'caught',
      at: new Date(2026, 9, 11, 12, 30),
    });
    const at = (m: number) => new Date(2026, 9, 11, 12, m).toISOString();
    const first = receipt({ amount: 45_000, from: 'alert@techcombank.com.vn', at: at(31) });
    const second = receipt({
      id: 'c2Vjb25kLWNvZmZlZS0wMDAwMDAwMDAw',
      amount: 45_000,
      from: 'alert@techcombank.com.vn',
      at: at(37),
    });
    await run(server([first]).source);
    await run(server([second]).source);
    const spends = store.getSnapshot().cycleSpends;
    expect(spends).toHaveLength(2);
    expect(spends.some((s) => s.id === tapped.row.id)).toBe(true);
    expect(spends.some((s) => s.id === second.id)).toBe(true);
  });

  it('keeps the refund an email read when it merges into the bank’s alert of the money', async () => {
    const alerted = await actions.captureSpend({
      amount: 129_000,
      categoryId: 'food',
      merchant: '',
      source: 'alert',
      status: 'caught',
      detail: 'Techcombank',
      direction: 'in',
      at: new Date(2026, 9, 11, 10, 0),
    });
    const refund = receipt({
      amount: 129_000,
      kind: 'refund',
      merchant: 'Shopee',
      from: 'info@mail.shopee.vn',
      at: new Date(2026, 9, 11, 10, 2).toISOString(),
    });
    await run(server([refund]).source);
    const spends = store.getSnapshot().cycleSpends;
    expect(spends).toHaveLength(1);
    expect(spends[0]).toMatchObject({ id: alerted.row.id, moneyIn: 'refund', merchant: 'Shopee' });
  });

  it('merges a dollar charge tapped with Apple Pay with the bank’s email for it', async () => {
    const tapped = await actions.captureSpend({
      amount: 0,
      foreignAmount: { currency: 'USD', amount: 99, rate: 0 },
      categoryId: 'shopping',
      merchant: 'Apple',
      source: 'applePay',
      status: 'caught',
      at: new Date(2026, 9, 11, 10, 25),
    });
    const emailed = receipt({
      amount: 9_900,
      currency: 'USD',
      merchant: 'Apple',
      from: 'info@info.vietcombank.com.vn',
      at: new Date(2026, 9, 11, 10, 26).toISOString(),
    });
    await run(server([emailed]).source);
    const spends = store.getSnapshot().cycleSpends;
    expect(spends).toHaveLength(1);
    expect(spends[0]?.id).toBe(tapped.row.id);
  });

  it('makes one spend of the bank’s alert and the shop’s receipt for one payment', async () => {
    const at = (s: number) => new Date(2026, 9, 11, 10, 25, s).toISOString();
    const alert = receipt({
      id: 'YmFuay1hbGVydC1mb3Itb25lLXBheW1lbnQ',
      amount: 607_790,
      merchant: '',
      from: 'info@info.vietcombank.com.vn',
      at: at(31),
    });
    const shop = receipt({
      id: 'c2hvcC1yZWNlaXB0LWZvci1vbmUtcGF5bWVu',
      amount: 607_790,
      merchant: 'meo.petshop',
      from: 'info@mail.shopee.vn',
      at: at(35),
    });
    expect(await run(server([alert, shop]).source)).toEqual({ saved: 2, acknowledged: 2 });
    const spends = store.getSnapshot().cycleSpends;
    expect(spends).toHaveLength(1);
    expect(spends[0]).toMatchObject({ id: alert.id, merchant: 'meo.petshop' });
  });

  it('saves a receipt once when the acknowledgement was lost and it comes again', async () => {
    const remote = server([receipt()]);
    remote.source.failAck = true;
    await expect(run(remote.source)).rejects.toThrow('offline');
    expect(await store.tables.spends.get(receipt().id)).not.toBeNull();
    remote.source.failAck = false;
    expect(await run(remote.source)).toEqual({ saved: 0, acknowledged: 1 });
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('merges with the same payment scanned a minute earlier', async () => {
    const scanned = await actions.captureSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'Phở Hòa',
      source: 'qr',
      status: 'pending',
      at: new Date(2026, 9, 11, 12, 29),
    });
    const emailed = receipt({
      amount: 45_000,
      merchant: 'PHO HOA',
      at: new Date(2026, 9, 11, 12, 30).toISOString(),
      from: 'thongbao@mbbank.com.vn',
    });
    const remote = server([emailed]);
    await run(remote.source);
    const spends = store.getSnapshot().cycleSpends;
    expect(spends).toHaveLength(1);
    expect(spends[0]?.id).toBe(scanned.row.id);
    expect(await actions.sightings(scanned.row.id)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: 'email', detail: 'thongbao@mbbank.com.vn' }),
      ]),
    );
    // Fetched again (its acknowledgement lost), the sighting is found and nothing is added.
    expect(await run(server([emailed]).source)).toEqual({ saved: 0, acknowledged: 1 });
    expect(store.getSnapshot().cycleSpends).toHaveLength(1);
  });

  it('keeps a second payment the bank printed in the same minute as a merged one', async () => {
    await actions.captureSpend({
      amount: 45_000,
      categoryId: 'food',
      merchant: 'Phở Hòa',
      source: 'qr',
      status: 'pending',
      at: new Date(2026, 9, 11, 12, 30),
    });
    const at = new Date(2026, 9, 11, 12, 30).toISOString();
    const merged = receipt({ id: 'bWVyZ2VkLXdpdGgtdGhlLXNjYW4tMDAwMDA', amount: 45_000, at });
    const other = receipt({ id: 'YS1zZWNvbmQtcGF5bWVudC0wMDAwMDAwMDA', amount: 30_000, at });
    await run(server([merged]).source);
    expect(await run(server([other]).source)).toEqual({ saved: 1, acknowledged: 1 });
    expect(
      store
        .getSnapshot()
        .cycleSpends.map((s) => s.amount)
        .sort(),
    ).toEqual([30_000, 45_000]);
    // The merged one, fetched again, is still known by its own id.
    expect(await run(server([merged]).source)).toEqual({ saved: 0, acknowledged: 1 });
  });

  it('changes nothing when the server cannot be reached', async () => {
    const ack = jest.fn<EmailCaptureSource['ack']>();
    const source: EmailCaptureSource = { fetch: () => Promise.reject(new Error('network')), ack };
    await expect(run(source)).rejects.toThrow('network');
    expect(ack).not.toHaveBeenCalled();
    expect(store.getSnapshot().cycleSpends).toHaveLength(0);
  });

  it('asks the server to delete nothing when nothing is waiting', async () => {
    const remote = server([]);
    expect(await run(remote.source)).toEqual({ saved: 0, acknowledged: 0 });
    expect(remote.acked).toEqual([]);
  });
});

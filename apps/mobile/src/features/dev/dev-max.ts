import type { CustomerState } from '../purchases/purchases-port';

export const DEV_MAX_KEY = 'devMax';

export const PERSONAL_BUILD = true;

export const DEV_MAX = {
  active: true,
  plan: 'yearly',
  inTrial: false,
  trialEndsAt: null,
  renewsAt: null,
  endsAt: null,
  willRenew: true,
} as const;

export function withDevMax(
  customer: CustomerState,
  on: boolean,
): CustomerState {
  return PERSONAL_BUILD || (__DEV__ && on)
    ? { ...customer, max: DEV_MAX }
    : customer;
}

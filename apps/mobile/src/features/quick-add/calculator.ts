import { pressKey, type KeypadKey, type KeypadState } from '@6pm/domain';

export type Operator = '+' | '-' | '*' | '/';
export type CalculatorKey = KeypadKey | Operator | 'clear';

export interface Calculation {
  readonly left: number;
  readonly operator: Operator;
  readonly fresh: boolean;
}

export function calculate(left: number, right: number, op: Operator) {
  switch (op) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return right === 0 ? NaN : left / right;
  }
}

export function resultKeys(keys: KeypadState, value: number): KeypadState | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const decimals = keys.digits.includes('.') ? 2 :
    keys.currency === 'VND' || keys.currency === 'JPY' ? 0 : 2;
  const digits = String(Number(value.toFixed(decimals)));
  if (digits.replace('.', '').length > 10) return null;
  return { ...keys, digits };
}

export function calculatorDigit(
  keys: KeypadState,
  key: KeypadKey,
  fresh: boolean,
) {
  return pressKey(fresh ? { ...keys, digits: '' } : keys, key);
}

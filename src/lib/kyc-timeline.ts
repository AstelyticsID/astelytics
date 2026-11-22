// One client-side demonstration clock drives face motion and completion gates.
export const BLINK_START = 1500;
export const BLINK_END = 2900;
export const TURN_START = 3300;
export const TURN_END = 6300;
export const VERIFIED_AT = 7200;

export function kycState(elapsed: number) {
  const blink = elapsed >= BLINK_START && elapsed < BLINK_END;
  const turning = elapsed >= TURN_START && elapsed < TURN_END;
  const actionsComplete = elapsed >= TURN_END;
  const verified = elapsed >= VERIFIED_AT;
  return { blink, turning, actionsComplete, verified };
}
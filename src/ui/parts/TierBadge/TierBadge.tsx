import type { School } from '../../../engine/rules.ts';
import { TIER_LABEL } from '../../../state/judged.ts';
import styles from './TierBadge.module.css';

/** How widely a rule is agreed on (canvas J2). The word says it; the fill only helps to scan. */
export function TierBadge({ tier }: { tier: School }) {
  return (
    <span className={styles.badge} data-tier={tier}>
      {TIER_LABEL[tier]}
    </span>
  );
}

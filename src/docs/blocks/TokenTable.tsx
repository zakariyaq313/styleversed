import { useState } from 'react';
import { contrastRatio } from '../../color/contrast.ts';
import type { Oklch } from '../../color/convert.ts';
import { parseOklch } from '../../color/css.ts';
import { ROLES } from '../../theme/roles.ts';
import styles from './docs.module.css';

type Mode = 'light' | 'dark';
const MODES: readonly Mode[] = ['light', 'dark'];

/** Reads every role as the stylesheet resolves it in one mode, through a probe element. */
function readMode(mode: Mode): ReadonlyMap<string, Oklch> {
  const probe = document.createElement('div');
  probe.dataset['mode'] = mode;
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const values = new Map<string, Oklch>();
  for (const { token } of ROLES) {
    const color = parseOklch(style.getPropertyValue(`--${token}`));
    if (color) values.set(token, color);
  }
  probe.remove();
  return values;
}

const fmt = (n: number, places: number) => n.toFixed(places);

/**
 * Every colour role in both modes, with its value and its measured contrast on the harder of its
 * grounds. The ratios are computed here, by src/color, from the values the stylesheet holds.
 */
export function TokenTable() {
  const [values] = useState(() => ({ light: readMode('light'), dark: readMode('dark') }));

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Role and how it is derived</th>
          <th scope="col">Light</th>
          <th scope="col">Dark</th>
        </tr>
      </thead>
      <tbody>
        {ROLES.map((role) => (
          <tr key={role.token}>
            <th scope="row" className={styles.roleCell}>
              <code className={styles.token}>--{role.token}</code>
              <span>{role.use}</span>
              <span className={styles.derivation}>{role.derivation}</span>
            </th>
            {MODES.map((mode) => {
              const color = values[mode].get(role.token);
              const against = role.against;
              const ratio =
                color && against
                  ? Math.min(
                      ...against.tokens.map((g) => {
                        const ground = values[mode].get(g);
                        return ground ? contrastRatio(color, ground) : 0;
                      }),
                    )
                  : null;
              return (
                <td key={mode} data-mode={mode} className={styles.modeCell}>
                  <div className={styles.modeValue}>
                    <span
                      className={styles.swatch}
                      style={{ background: `var(--${role.token})` }}
                      aria-hidden="true"
                    />
                    <span className={styles.values}>
                      {color ? (
                        <span>
                          L {fmt(color[0], 3)} C {fmt(color[1], 3)} H {fmt(color[2], 0)}
                        </span>
                      ) : null}
                      {ratio !== null && against ? (
                        <>
                          <span>
                            {fmt(ratio, 2)}:1 (aim {against.target})
                          </span>
                          <span>on {against.tokens.join(', ')}</span>
                        </>
                      ) : (
                        <span>a ground, or decorative</span>
                      )}
                    </span>
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

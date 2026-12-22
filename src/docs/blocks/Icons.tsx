import { Icon, ICON_NAMES } from '../../ui/icons/Icon.tsx';
import styles from './docs.module.css';

/** Every icon at the size it is used most, with its name. */
export function Icons() {
  return (
    <ul className={styles.icons}>
      {ICON_NAMES.map((name) => (
        <li key={name} className={styles.icon}>
          <Icon name={name} size={24} />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  );
}

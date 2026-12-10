import type { Path } from '../../state/answers.ts';
import { Icon, type IconName } from '../icons/Icon.tsx';
import { RadioCard } from '../RadioCard/RadioCard.tsx';
import styles from './PathStep.module.css';

const PATHS: readonly {
  id: Path;
  title: string;
  description: string;
  example: string;
  icon: IconName;
}[] = [
  {
    id: 'find',
    title: 'Find what goes with something I own',
    description: 'Pick the pieces you have. We suggest the rest, best first.',
    example: 'e.g. a white Oxford shirt',
    icon: 'search',
  },
  {
    id: 'check',
    title: 'Check an outfit I’ve put together',
    description: 'Tell us every piece. We say what works, what doesn’t, and the smallest fix.',
    example: 'e.g. khaki chinos, black loafers',
    icon: 'check',
  },
  {
    id: 'whole',
    title: 'Suggest a whole outfit',
    description: 'Nothing in mind yet? We start from where you’re going.',
    example: 'e.g. a wedding next month',
    icon: 'star',
  },
];

export interface PathStepProps {
  /** The step question's id: the group is named by it. */
  labelledBy: string;
  path: Path | null;
  onSelect: (path: Path) => void;
}

/** Step 1: three ways in. */
export function PathStep({ labelledBy, path, onSelect }: PathStepProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={styles.grid}>
      {PATHS.map((p) => (
        <RadioCard
          key={p.id}
          name="path"
          value={p.id}
          checked={path === p.id}
          onSelect={() => {
            onSelect(p.id);
          }}
          title={p.title}
          description={p.description}
          footnote={p.example}
          icon={<Icon name={p.icon} size={24} />}
          variant="path"
        />
      ))}
    </div>
  );
}

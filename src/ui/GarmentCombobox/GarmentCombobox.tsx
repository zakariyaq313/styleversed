import type { GarmentDef } from '../../data/garments.ts';
import { Combobox, type ComboboxOption } from '../Combobox/Combobox.tsx';

export interface GarmentComboboxProps {
  /** The row's label ("Top"): names the control and the sheet. */
  label: string;
  garments: readonly GarmentDef[];
  value: string | null;
  /**
   * The first option, for no garment: "Not decided, suggest one" or "Choose a top". Null leaves it
   * out, where a piece can't be taken away (the only piece you chose on the results).
   */
  noneLabel: string | null;
  /** `closing` is true when the choice also closes the list (always on desktop). */
  onChange: (garmentId: string | null, closing: boolean) => void;
  phone: boolean;
  /** The row's hint, read after the name ("doesn’t fit with the rest"). */
  describedBy?: string | undefined;
  align?: 'start' | 'end';
  /** Shown while nothing is chosen and there's no none option. */
  placeholder?: string;
}

/** Shows the term only when it says something the plain name doesn't. */
const termOf = (g: GarmentDef) => (g.term.toLowerCase() === g.name.toLowerCase() ? '' : g.term);

/** The garment list (D34): the plain name, then the precise term, and how to tell it apart. */
export function GarmentCombobox({ garments, noneLabel, label, ...rest }: GarmentComboboxProps) {
  const options: ComboboxOption[] = [
    ...(noneLabel === null ? [] : [{ id: null, plain: noneLabel, term: '', tell: '' }]),
    ...garments.map((g) => ({ id: g.id, plain: g.name, term: termOf(g), tell: g.tell ?? '' })),
  ];
  return <Combobox label={label} name={`${label} garment`} options={options} {...rest} />;
}

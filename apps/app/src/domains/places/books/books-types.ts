export type BookTestament = 'old' | 'new';

export type Book = {
  id: string;
  name: string;
  abbreviation: string;
  order: number;
  testament: BookTestament;
  deuterocanonical: boolean;
};

const TESTAMENTS: readonly BookTestament[] = ['old', 'new'];

export function isBookList(value: unknown): value is Book[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) {
      return false;
    }

    const {
      id, name, abbreviation, order, testament, deuterocanonical,
    } = entry as {
      id?: unknown;
      name?: unknown;
      abbreviation?: unknown;
      order?: unknown;
      testament?: unknown;
      deuterocanonical?: unknown;
    };

    return (
      typeof id === 'string'
      && typeof name === 'string'
      && typeof abbreviation === 'string'
      && abbreviation.length > 0
      && typeof order === 'number'
      && Number.isInteger(order)
      && TESTAMENTS.includes(testament as BookTestament)
      && typeof deuterocanonical === 'boolean'
    );
  });
}

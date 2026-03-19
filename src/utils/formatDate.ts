import { formatDistanceToNow, isValid, parseISO } from 'date-fns';

export function formatDate(isoString?: string | null): string {
  if (!isoString) {
    return '';
  }

  const parsedDate = parseISO(isoString);

  if (!isValid(parsedDate)) {
    return '';
  }

  return formatDistanceToNow(parsedDate, { addSuffix: true });
}

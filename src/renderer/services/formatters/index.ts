import type { FormatterInput, FormatterOutput } from '@shared/formatter';
import { isFormatCapable } from '@shared/languages';

export function canFormat(input: Pick<FormatterInput, 'language'>) {
  return isFormatCapable(input.language);
}

export async function formatCode(input: FormatterInput): Promise<FormatterOutput> {
  return window.codeword.formatCode(input);
}

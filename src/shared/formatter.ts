import type { SupportedLanguage } from './languages';
import type { FormattingSettings } from './settings';

export type FormatterInput = {
  code: string;
  language: SupportedLanguage;
  options: FormattingSettings;
};

export type FormatterOutput = {
  code: string;
  formatted: boolean;
  formatterName: string;
  warnings?: string[];
};

export type FormatterError = {
  message: string;
  formatterName: string;
  language: string;
  line?: number;
  column?: number;
  rawError?: string;
};

export interface CodeFormatter {
  canFormat(language: SupportedLanguage): boolean;
  format(input: FormatterInput): Promise<FormatterOutput>;
}

export type WordHtmlResult = {
  html: string;
  plainText: string;
};

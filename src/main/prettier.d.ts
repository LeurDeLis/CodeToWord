declare module 'prettier' {
  export type Options = {
    parser?: string;
    printWidth?: number;
    tabWidth?: number;
    useTabs?: boolean;
    semi?: boolean;
    singleQuote?: boolean;
    trailingComma?: 'none' | 'es5' | 'all';
    bracketSpacing?: boolean;
    arrowParens?: 'avoid' | 'always';
    htmlWhitespaceSensitivity?: 'css' | 'strict' | 'ignore';
  };

  export function format(source: string, options?: Options): string;

  const prettier: {
    format: typeof format;
  };

  export default prettier;
}

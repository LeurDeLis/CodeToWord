import type { SupportedLanguage } from './languages';

export const SAMPLE_CODE: Partial<Record<SupportedLanguage, string>> = {
  c: `#include <stdio.h>

int factorial(int n) {
  if (n <= 1) {
    return 1;
  }
  return n * factorial(n - 1);
}

int main(void) {
  // 中文注释：测试 Word 粘贴
  printf("factorial=%d\\n", factorial(5));
  return 0;
}
`,
  cpp: `#include <iostream>
#include <vector>

template <typename T>
T sum(const std::vector<T>& values) {
  T total{};
  for (const auto& value : values) {
    total += value;
  }
  return total;
}

int main() {
  std::vector<int> numbers{1, 2, 3, 4};
  std::cout << "sum=" << sum(numbers) << std::endl;
}
`,
  python: `from dataclasses import dataclass


@dataclass
class User:
    name: str
    score: int


def greet(user: User) -> str:
    # 中文注释：保留缩进、颜色和符号 <>&
    if user.score >= 90:
        return f"Hello, {user.name}! Excellent."
    return f"Hello, {user.name}."


print(greet(User("Ada", 98)))
`,
  html: `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>CodeToWord</title>
  </head>
  <body>
    <main class="panel">
      <!-- 中文注释：测试 HTML escape -->
      <button data-action="copy">Copy & Paste</button>
    </main>
  </body>
</html>
`,
  bash: `#!/usr/bin/env bash
set -euo pipefail

name="\${1:-World}"

deploy() {
  local target="$1"
  if [[ -z "$target" ]]; then
    echo "missing target" >&2
    return 1
  fi
  echo "Deploying to $target"
}

deploy "$name"
`,
  javascript: `const users = [
  { name: 'Ada', score: 98 },
  { name: 'Linus', score: 87 },
];

function renderUser(user) {
  // 中文注释：测试颜色、缩进和特殊字符 <>&
  return \`<li data-score="\${user.score}">\${user.name}</li>\`;
}

console.log(users.map(renderUser).join('\\n'));
`,
  typescript: `type User = {
  name: string;
  score: number;
};

const users: User[] = [
  { name: 'Ada', score: 98 },
  { name: 'Grace', score: 95 },
];

export function topUser(values: User[]): User | undefined {
  return values.toSorted((a, b) => b.score - a.score)[0];
}
`,
  json: `{
  "name": "CodeToWord",
  "features": ["format", "highlight", "copy-to-word"],
  "private": true,
  "notes": "中文注释不会乱码"
}
`,
  markdown: `# CodeToWord

This sample checks **Markdown** highlighting.

\`\`\`js
console.log("copy <code> to Word");
\`\`\`

- format code
- copy rich HTML
- keep indentation
`,
  plaintext: `Plain text sample
  Indented line with spaces
	Indented line with a tab
中文注释、symbols: < > & " '
`
};

export function getSampleCode(language: SupportedLanguage): string {
  return SAMPLE_CODE[language] ?? SAMPLE_CODE.plaintext ?? '';
}

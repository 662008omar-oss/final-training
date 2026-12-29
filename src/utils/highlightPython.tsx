import React from 'react';

const KEYWORDS = new Set([
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'not',
  'and',
  'or',
  'break',
  'continue',
  'pass',
  'import',
  'from',
  'as',
  'def',
  'return',
  'True',
  'False',
  'None',
]);

const BUILTINS = new Set([
  'print',
  'input',
  'int',
  'float',
  'str',
  'bool',
  'len',
  'type',
  'range',
  'list',
  'abs',
  'round',
  'min',
  'max',
  'sum',
  'pow',
  'math',
  'sqrt',
  'ceil',
  'floor',
  'pi',
  'upper',
  'lower',
  'strip',
  'find',
  'replace',
  'title',
  'isdigit',
]);

// Safe tokenizer returning React spans (no dangerouslySetInnerHTML)
const TOKEN_REGEX =
  /(#.*$)|((?:f|F)?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/gm;

export function highlightPython(code: string): React.ReactNode {
  const lines = code.split('\n');
  return lines.map((line, lineIdx) => {
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    TOKEN_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = TOKEN_REGEX.exec(line)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(line.slice(lastIndex, match.index));
      }
      const [full, comment, str, num, ident] = match;
      if (comment) {
        nodes.push(
          <span key={`${lineIdx}-${match.index}`} className="py-cm">
            {comment}
          </span>,
        );
      } else if (str) {
        nodes.push(
          <span key={`${lineIdx}-${match.index}`} className="py-str">
            {str}
          </span>,
        );
      } else if (num) {
        nodes.push(
          <span key={`${lineIdx}-${match.index}`} className="py-num">
            {num}
          </span>,
        );
      } else if (ident) {
        if (KEYWORDS.has(ident)) {
          nodes.push(
            <span key={`${lineIdx}-${match.index}`} className="py-kw">
              {ident}
            </span>,
          );
        } else if (BUILTINS.has(ident)) {
          nodes.push(
            <span key={`${lineIdx}-${match.index}`} className="py-bi">
              {ident}
            </span>,
          );
        } else {
          nodes.push(full);
        }
      }
      lastIndex = match.index + full.length;
    }

    if (lastIndex < line.length) {
      nodes.push(line.slice(lastIndex));
    }

    return (
      <span key={lineIdx} className="block">
        {nodes.length > 0 ? nodes : ' '}
      </span>
    );
  });
}

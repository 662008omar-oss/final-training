import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlightPython } from '../utils/highlightPython';
import { copyToClipboard } from '../utils/helpers';

interface CodeBlockProps {
  code: string;
  label?: string;
  onCopy?: (msg: string) => void;
  compact?: boolean;
  isOutput?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  label,
  onCopy,
  compact = false,
  isOutput = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      onCopy?.(isOutput ? 'تم نسخ المخرج' : 'تم نسخ الكود');
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div
      dir="ltr"
      className={`group relative rounded-lg border border-slate-200 dark:border-zinc-800 ${
        isOutput
          ? 'bg-slate-100/90 dark:bg-zinc-900/90'
          : 'bg-slate-50 dark:bg-zinc-950/90'
      } overflow-hidden text-left`}
    >
      {(label || true) && (
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800/80 px-3 py-1.5 bg-slate-100/70 dark:bg-zinc-900/60">
          <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            {label ?? (isOutput ? 'Output' : 'Python')}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="no-print inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label={isOutput ? 'نسخ المخرج' : 'نسخ الكود'}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      <pre
        className={`font-mono overflow-x-auto leading-relaxed ${
          compact ? 'px-3 py-2.5 text-[12.5px]' : 'px-4 py-3.5 text-[13px]'
        } ${
          isOutput
            ? 'text-slate-800 dark:text-zinc-200'
            : 'text-slate-800 dark:text-zinc-100'
        }`}
      >
        <code>{isOutput ? code : highlightPython(code)}</code>
      </pre>
    </div>
  );
};

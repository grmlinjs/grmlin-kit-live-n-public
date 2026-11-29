'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

const INSTALL = 'npx @react-native-reusables/cli@latest add button';

export function InstallCommand() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(INSTALL);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="bg-card text-muted-foreground hover:text-foreground group flex items-center gap-3 rounded-md border px-4 py-2.5 font-mono text-sm shadow-sm transition-colors"
      aria-label="Copy the install command">
      <span className="text-primary">$</span>
      {INSTALL}
      {copied ? (
        <CheckIcon className="text-primary size-4" />
      ) : (
        <CopyIcon className="size-4 opacity-60 group-hover:opacity-100" />
      )}
    </button>
  );
}

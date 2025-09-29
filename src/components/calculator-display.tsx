'use client';

import { Input } from '@/components/ui/input';

type CalculatorDisplayProps = {
  displayValue: string;
  infoText: string;
};

export function CalculatorDisplay({ displayValue, infoText }: CalculatorDisplayProps) {
  return (
    <div className="bg-input rounded-md m-2 p-2 border-2 border-primary/10 shadow-inner">
      <Input
        type="text"
        id="display"
        readOnly
        value={displayValue}
        className="w-full h-16 text-4xl text-right font-code bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 selection:bg-accent/30"
        aria-live="polite"
        aria-label="Calculator display"
      />
      <h2
        id="info"
        className="grande text-xs text-right text-muted-foreground h-4 truncate font-code"
        title="Info sobre el número"
      >
        {infoText}
      </h2>
    </div>
  );
}

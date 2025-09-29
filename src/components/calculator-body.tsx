import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export function CalculatorBody({ children }: { children: ReactNode }) {
  return (
    <Card className="w-full max-w-xs sm:max-w-sm rounded-lg border-4 border-primary/20 bg-card shadow-2xl overflow-hidden">
      <div className="p-4 bg-primary/90 text-primary-foreground flex justify-between items-center">
        <h1 className="text-xl font-bold font-headline tracking-wider">CASIO</h1>
        <div className="text-xs text-right">
          <p>WEB-CALC</p>
          <p className="font-bold">fx-AI</p>
        </div>
      </div>
      <div className="w-1/3 h-4 bg-gray-800/70 mx-4 my-2 rounded-sm border border-black/20" aria-hidden="true"></div>
      <CardContent className="p-0">
        {children}
      </CardContent>
    </Card>
  );
}

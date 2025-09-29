'use client';

import { useState } from 'react';
import { CalculatorView } from '@/components/calculator-view';
import { CsvView } from '@/components/csv-view';
import { CalculatorBody } from '@/components/calculator-body';
import { Button } from '@/components/ui/button';
import { ArrowLeftRight } from 'lucide-react';

export default function Home() {
  const [isCsvMode, setIsCsvMode] = useState(false);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <CalculatorBody>
        <div className="flex justify-end p-2 border-b">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCsvMode(!isCsvMode)}
            aria-label={isCsvMode ? "Switch to standard calculator" : "Switch to CSV mode"}
          >
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            {isCsvMode ? 'Calculator' : 'CSV Mode'}
          </Button>
        </div>
        <div className="p-2">
            {isCsvMode ? (
            <CsvView />
            ) : (
            <CalculatorView />
            )}
        </div>
      </CalculatorBody>
    </main>
  );
}

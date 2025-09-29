'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { CalculatorDisplay } from './calculator-display';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Terminal } from 'lucide-react';

export function CsvView() {
  const [csvInput, setCsvInput] = useState('1, 2, 3, 4, 5');
  const [output, setOutput] = useState('');
  const [info, setInfo] = useState('Introduzca valores separados por comas');

  const parseAndValidate = (): number[] | null => {
    if (!csvInput.trim()) {
      setInfo('Error: La lista está vacía.');
      setOutput('Error');
      return null;
    }
    const numbers = csvInput.split(',').map(s => s.trim()).filter(s => s !== '').map(Number);

    if (numbers.some(isNaN)) {
      setInfo('Error: La lista contiene valores no numéricos.');
      setOutput('Error');
      return null;
    }
    return numbers;
  };

  const handleSumatorio = () => {
    const numbers = parseAndValidate();
    if (numbers) {
      const sum = numbers.reduce((a, b) => a + b, 0);
      setOutput(String(sum));
      setInfo(`Sumatorio de ${numbers.length} valores.`);
    }
  };

  const handleOrdenar = () => {
    const numbers = parseAndValidate();
    if (numbers) {
      const sorted = [...numbers].sort((a, b) => a - b);
      setCsvInput(sorted.join(', '));
      setInfo('Lista ordenada de forma ascendente.');
      setOutput('');
    }
  };

  const handleRevertir = () => {
    const numbers = parseAndValidate();
    if (numbers) {
      const reversed = [...numbers].reverse();
      setCsvInput(reversed.join(', '));
      setInfo('Lista invertida.');
      setOutput('');
    }
  };
  
  const handleQuitar = () => {
    const numbers = parseAndValidate();
    if (numbers) {
      numbers.pop();
      setCsvInput(numbers.join(', '));
      setInfo('Último elemento eliminado.');
      setOutput('');
    }
  };

  const handleMedia = () => {
    const numbers = parseAndValidate();
    if (numbers && numbers.length > 0) {
      const sum = numbers.reduce((a, b) => a + b, 0);
      const mean = sum / numbers.length;
      setOutput(String(mean.toFixed(4)));
      setInfo(`Media de ${numbers.length} valores.`);
    } else if (numbers && numbers.length === 0) {
      setInfo('Error: No se puede calcular la media de una lista vacía.');
      setOutput('Error');
    }
  };


  return (
    <div className="flex flex-col gap-4 p-2">
      <Alert>
        <Terminal className="h-4 w-4" />
        <AlertTitle>Modo CSV</AlertTitle>
        <AlertDescription>
          Opere con listas de números. Los resultados de las operaciones se mostrarán en la pantalla de abajo.
        </AlertDescription>
      </Alert>

      <Textarea
        value={csvInput}
        onChange={(e) => setCsvInput(e.target.value)}
        placeholder="Ej: 1, 2, 3.14, -5"
        className="font-code text-base"
        rows={4}
        aria-label="CSV Input"
      />

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={handleSumatorio}>Sumatorio</Button>
        <Button onClick={handleMedia}>Media</Button>
        <Button onClick={handleOrdenar}>Ordenar</Button>
        <Button onClick={handleRevertir}>Revertir</Button>
        <Button onClick={handleQuitar} className="col-span-2">Quitar Último</Button>
      </div>

      <CalculatorDisplay displayValue={output} infoText={info} />
    </div>
  );
}

'use client';

import { useState, useCallback, CSSProperties, Fragment } from 'react';
import { CalculatorDisplay } from './calculator-display';
import { Button } from './ui/button';
import { getVisualFeedbackMethod } from '@/ai/flows/dynamic-visual-feedback';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Atom, Sigma, Repeat, ArrowLeft, SortAscending, SigmaSquare } from 'lucide-react';


type ButtonType = 'number' | 'operator' | 'special' | 'equals';

type ButtonConfig = {
  id: string;
  label: string | JSX.Element;
  handler: () => void;
  type: ButtonType;
  className?: string;
};

export function CalculatorView() {
  const [displayValue, setDisplayValue] = useState('0');
  const [info, setInfo] = useState('Info sobre el número');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(true);
  const [dynamicStyles, setDynamicStyles] = useState<{ [key: string]: CSSProperties }>({});
  const [errorLog, setErrorLog] = useState<string[]>([]);

  const addErrorLog = (message: string) => {
    const timestamp = new Date().toLocaleString();
    setErrorLog(prev => [`${timestamp}: ${message}`, ...prev]);
  };

  const updateInfo = useCallback((result: number | null, customMessage: string = '') => {
    if (customMessage) {
      setInfo(customMessage);
      return;
    }
    if (result === null) {
      setInfo('Info sobre el número');
    } else if (result < 100) {
      setInfo('Info: El resultado es menor que 100');
    } else if (result >= 100 && result <= 200) {
      setInfo('Info: El resultado está entre 100 y 200');
    } else {
      setInfo('Info: El resultado es superior a 200');
    }
  }, []);

  const clearAll = useCallback(() => {
    setDisplayValue('0');
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(true);
    updateInfo(null);
  }, [updateInfo]);

  const handlePress = async (button: ButtonConfig) => {
    button.handler();
    
    try {
      const feedback = await getVisualFeedbackMethod({
        buttonType: button.type,
        recentPresses: 1,
        currentTheme: 'light',
      });

      let style: CSSProperties = {};
      if (feedback.feedbackType === 'animation' && feedback.animationEffect) {
        style.animation = feedback.animationEffect;
      } else if (feedback.feedbackType === 'visual' && feedback.visualEffect) {
        const [property, value] = feedback.visualEffect.split(':');
        if (property && value) {
            const camelCaseProperty = property.trim().replace(/-./g, char => char[1].toUpperCase());
            style = { ...style, [camelCaseProperty]: value.trim().replace(';', '') };
        }
      }

      setDynamicStyles({ [button.id]: style });
      setTimeout(() => {
        setDynamicStyles({});
      }, 500);
    } catch (error) {
      console.error("AI feedback failed:", error);
    }
  };

  const inputDigit = useCallback((digit: string) => {
    if (waitingForOperand) {
      setDisplayValue(digit);
      setWaitingForOperand(false);
    } else {
      setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
    }
  }, [displayValue, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplayValue('0.');
      setWaitingForOperand(false);
    } else if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
    }
  }, [displayValue, waitingForOperand]);
  
  const performOperation = useCallback((nextOperation: string) => {
    const inputValue = parseFloat(displayValue);

    if (isNaN(inputValue)) {
      updateInfo('Error: Entrada no válida');
      addErrorLog('Invalid input for operation.');
      return;
    }

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operation) {
      const currentValue = prevValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);
      setPrevValue(newValue);
      setDisplayValue(String(newValue));
      updateInfo(newValue);
    }
    
    setWaitingForOperand(true);
    setOperation(nextOperation);
  }, [displayValue, prevValue, operation, updateInfo]);

  const calculate = (val1: number, val2: number, op: string): number => {
    switch (op) {
      case '+': return val1 + val2;
      case '-': return val1 - val2;
      case '*': return val1 * val2;
      case '/': return val1 / val2;
      case 'x^y': return Math.pow(val1, val2);
      default: return val2;
    }
  };

  const handleEquals = useCallback(() => {
    const inputValue = parseFloat(displayValue);
    if (operation && prevValue !== null) {
      if (isNaN(inputValue)) {
        updateInfo('Error: Entrada no válida');
        addErrorLog('Invalid input for equals.');
        return;
      }
      const result = calculate(prevValue, inputValue, operation);
      setDisplayValue(String(result));
      updateInfo(result, `Operación: ${operation}`);
      setPrevValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  }, [displayValue, operation, prevValue, updateInfo]);

  const handleUnitaryOperation = useCallback((op: string) => {
    const inputValue = parseFloat(displayValue);
    if (isNaN(inputValue)) {
        updateInfo('Error: Entrada no válida');
        addErrorLog(`Invalid input for unitary operation: ${op}`);
        return;
    }
    let result = inputValue;
    let infoMsg = '';
    try {
        switch (op) {
            case '√':
                if (inputValue < 0) {
                    infoMsg = 'Error: Raíz de negativo';
                    addErrorLog('Attempted square root of a negative number.');
                    throw new Error(infoMsg);
                }
                result = Math.sqrt(inputValue);
                infoMsg = `Raíz cuadrada de ${inputValue}`;
                break;
            case 'x²':
                result = Math.pow(inputValue, 2);
                infoMsg = `${inputValue} al cuadrado`;
                break;
            case 'x³':
                result = Math.pow(inputValue, 3);
                infoMsg = `${inputValue} al cubo`;
                break;
            case '|x|':
                result = Math.abs(inputValue);
                infoMsg = `Módulo de ${inputValue}`;
                break;
            case 'x!':
                if (!Number.isInteger(inputValue) || inputValue < 0) {
                    infoMsg = 'Error: Factorial no entero o negativo';
                    addErrorLog('Factorial on non-integer or negative number.');
                    throw new Error(infoMsg);
                }
                if (inputValue > 20) {
                    infoMsg = 'Error: Factorial muy grande';
                    addErrorLog('Factorial input too large.');
                    throw new Error(infoMsg);
                }
                result = factorial(inputValue);
                infoMsg = `Factorial de ${inputValue}`;
                break;
        }
        setDisplayValue(String(result));
        updateInfo(result, infoMsg);
        setWaitingForOperand(true);
    } catch(e: any) {
        setDisplayValue('Error');
        updateInfo(null, e.message);
        setWaitingForOperand(true);
    }
  }, [displayValue, updateInfo]);

  const factorial = (n: number): number => {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
  };
  
  const buttons: ButtonConfig[][] = [
    [
      { id: 'abs', label: '|x|', handler: () => handleUnitaryOperation('|x|'), type: 'special' },
      { id: 'pow3', label: <>x<sup>3</sup></>, handler: () => handleUnitaryOperation('x³'), type: 'special' },
      { id: 'powy', label: <>x<sup>y</sup></>, handler: () => performOperation('x^y'), type: 'operator' },
      { id: 'log', label: 'Log', handler: () => {}, type: 'special', className: 'text-gray-400' },
    ],
    [
      { id: 'clear', label: 'AC', handler: clearAll, type: 'special', className: 'bg-destructive/80 hover:bg-destructive text-destructive-foreground' },
      { id: 'sqrt', label: '√', handler: () => handleUnitaryOperation('√'), type: 'special' },
      { id: 'pow2', label: <>x<sup>2</sup></>, handler: () => handleUnitaryOperation('x²'), type: 'special' },
      { id: 'divide', label: '÷', handler: () => performOperation('/'), type: 'operator', className: 'bg-accent hover:bg-accent/90' },
    ],
    [
      { id: '7', label: '7', handler: () => inputDigit('7'), type: 'number' },
      { id: '8', label: '8', handler: () => inputDigit('8'), type: 'number' },
      { id: '9', label: '9', handler: () => inputDigit('9'), type: 'number' },
      { id: 'multiply', label: '×', handler: () => performOperation('*'), type: 'operator', className: 'bg-accent hover:bg-accent/90' },
    ],
    [
      { id: '4', label: '4', handler: () => inputDigit('4'), type: 'number' },
      { id: '5', label: '5', handler: () => inputDigit('5'), type: 'number' },
      { id: '6', label: '6', handler: () => inputDigit('6'), type: 'number' },
      { id: 'subtract', label: '-', handler: () => performOperation('-'), type: 'operator', className: 'bg-accent hover:bg-accent/90' },
    ],
    [
      { id: '1', label: '1', handler: () => inputDigit('1'), type: 'number' },
      { id: '2', label: '2', handler: () => inputDigit('2'), type: 'number' },
      { id: '3', label: '3', handler: () => inputDigit('3'), type: 'number' },
      { id: 'add', label: '+', handler: () => performOperation('+'), type: 'operator', className: 'bg-accent hover:bg-accent/90' },
    ],
    [
      { id: '0', label: '0', handler: () => inputDigit('0'), type: 'number', className: 'col-span-2' },
      { id: 'decimal', label: '.', handler: inputDecimal, type: 'number' },
      { id: 'equals', label: '=', handler: handleEquals, type: 'equals', className: 'bg-accent hover:bg-accent/90' },
    ],
     [
      { id: 'factorial', label: 'x!', handler: () => handleUnitaryOperation('x!'), type: 'special'},
    ]
  ];

  return (
    <div className="flex flex-col gap-2">
      <CalculatorDisplay displayValue={displayValue} infoText={info} />
      <div className="grid grid-cols-4 gap-2 px-2">
        {buttons[0].map(btn => (
            <Button key={btn.id} onClick={() => handlePress(btn)} style={dynamicStyles[btn.id]} className={`h-10 text-xs ${btn.className || ''}`} variant="secondary" size="sm" aria-label={btn.id}>
                {btn.label}
            </Button>
        ))}
      </div>
      <div className="grid grid-cols-4 grid-rows-5 gap-2 px-2">
        {buttons.slice(1,6).flat().map(btn => (
          <Button key={btn.id} onClick={() => handlePress(btn)} style={dynamicStyles[btn.id]} className={`h-12 text-xl ${btn.className || 'bg-primary/5'}`} variant="secondary" aria-label={btn.id}>
            {btn.label}
          </Button>
        ))}
      </div>
       <div className="grid grid-cols-4 gap-2 px-2">
          {buttons[6].map(btn => (
            <Button key={btn.id} onClick={() => handlePress(btn)} style={dynamicStyles[btn.id]} className={`h-12 text-xl col-start-4 ${btn.className || 'bg-primary/5'}`} variant="secondary" aria-label={btn.id}>
              {btn.label}
            </Button>
          ))}
          <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" className="h-12 text-sm col-span-3">Ver Errores</Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Registro de Errores</SheetTitle>
                    <SheetDescription>
                        Aquí se muestran los errores registrados durante el uso.
                    </SheetDescription>
                </SheetHeader>
                <ScrollArea className="h-[80vh] w-full rounded-md border p-4 mt-4">
                    {errorLog.length > 0 ? (
                        errorLog.map((log, index) => <p key={index} className="text-sm mb-2">{log}</p>)
                    ) : (
                        <p className="text-sm text-muted-foreground">No hay errores registrados.</p>
                    )}
                </ScrollArea>
            </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

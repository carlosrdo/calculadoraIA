# **App Name**: CasioFX WebCalc

## Core Features:

- Basic Arithmetic Operations: Perform addition, subtraction, multiplication, and division operations.
- Unitary Operations: Calculate the square, module and factorial of a number.
- Advanced Power Operations: Include functions to elevate a number to the cube and to any arbitrary power.
- CSV Operations: Add, order, revert, calculate mean and remove values from the input CSV lists.
- Improved Info Field: Update the information field depending on the performed operations. For example, it could display whether the outcome of a sum is between certain ranges, or to warn the user of CSV-processed data, negative square roots, or any type of potential error
- Robust Error Handling and Logging: Detect and handle invalid inputs (e.g., text instead of numbers, empty fields).
- Visual Feedback Tool: The application highlights the most recently pressed button. As a tool, an LLM decides on a method, either with visual (changing background) or animation effects.

## Style Guidelines:

- Primary color: Deep gray (#333333), reminiscent of classic calculator casings. In HSL, hue is almost irrelevant, saturation is around 0-3%, lightness is around 20%.
- Background color: Light gray (#F0F0F0), providing a subtle contrast and clean backdrop. In HSL, the hue is close to the primary color, the saturation should be 2% - 10% (just barely noticeable), lightness around 94%.
- Accent color: Orange (#FFA500), used for operation buttons and key interactive elements to draw attention.  In HSL, move approximately 30 degrees 'left' on the color wheel from the primary. In order to pop as an accent, this one should be somewhat saturated (around 80%) and bright (around 50-70%).
- Font: 'Inter' sans-serif font. A clean, sans-serif font should be used for numbers and labels.
- Font: 'Source Code Pro' monospace font, used only for displaying code or CSV input lists.
- Emulate the Casio FX-82 layout, buttons for numbers, operations (+, -, *, /), and special functions (square root, exponentiation, factorial) organized for easy access. Separate 'CSV Mode' in a distinct, navigable area, with a 'Back to Calculator' button for mode switching.
- Subtle button press animations provide feedback on user interactions. A loading animation may appear during CSV operations or other computationally intensive tasks.
'use server';

/**
 * @fileOverview Determines the best method to highlight the most recently pressed button
 * based on visual or animation effects.
 *
 * - getVisualFeedbackMethod - A function that handles the process of determining the best visual feedback method.
 * - VisualFeedbackInput - The input type for the getVisualFeedbackMethod function.
 * - VisualFeedbackOutput - The return type for the getVisualFeedbackMethod function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VisualFeedbackInputSchema = z.object({
  buttonType: z.string().describe('The type of the button pressed (e.g., number, operation, special).'),
  recentPresses: z.number().describe('Number of recent presses, can be used to determine intensity of visual feedback.'),
  currentTheme: z.string().describe('The current theme of the calculator (e.g., dark, light).'),
});
export type VisualFeedbackInput = z.infer<typeof VisualFeedbackInputSchema>;

const VisualFeedbackOutputSchema = z.object({
  feedbackType: z.enum(['visual', 'animation']).describe('The type of feedback to use.'),
  visualEffect: z.string().optional().describe('CSS classes or styles for visual feedback if feedbackType is visual.'),
  animationEffect: z.string().optional().describe('Animation name or parameters if feedbackType is animation.'),
  description: z.string().describe('Description of visual feedback to apply.'),
});
export type VisualFeedbackOutput = z.infer<typeof VisualFeedbackOutputSchema>;

export async function getVisualFeedbackMethod(input: VisualFeedbackInput): Promise<VisualFeedbackOutput> {
  return visualFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'visualFeedbackPrompt',
  input: {schema: VisualFeedbackInputSchema},
  output: {schema: VisualFeedbackOutputSchema},
  prompt: `Based on the type of button pressed ({{{buttonType}}}), the number of recent presses ({{{recentPresses}}}), and the current theme of the calculator ({{{currentTheme}}}), determine the best method to highlight the button.

Consider whether a visual effect (changing background color, adding a border) or an animation effect (pulse, glow) would be more appropriate.

Describe the effect in detail and provide specific CSS classes or animation parameters.

Ensure the chosen effect provides clear and immediate feedback to the user without being too distracting.

Return the feedbackType as either 'visual' or 'animation', and populate the corresponding visualEffect or animationEffect field with the details.

For example, if buttonType is operation and currentTheme is dark, animationEffect might be "pulse 0.5s ease-in-out".
For example, if buttonType is number and currentTheme is light, visualEffect might be "background-color: lightblue;"

Ensure that the description summarizes the effect.

Response:
`,
});

const visualFeedbackFlow = ai.defineFlow(
  {
    name: 'visualFeedbackFlow',
    inputSchema: VisualFeedbackInputSchema,
    outputSchema: VisualFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

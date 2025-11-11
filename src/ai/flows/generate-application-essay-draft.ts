'use server';

/**
 * @fileOverview Generates a draft of an application essay based on a prompt.
 *
 * - generateApplicationEssayDraft - A function that generates the essay draft.
 * - GenerateApplicationEssayDraftInput - The input type for the generateApplicationEssayDraft function.
 * - GenerateApplicationEssayDraftOutput - The return type for the generateApplicationEssayDraft function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateApplicationEssayDraftInputSchema = z.object({
  prompt: z
    .string()
    .describe(
      'A prompt outlining the student’s background, aspirations, and any other relevant information for the application essay.'
    ),
});
export type GenerateApplicationEssayDraftInput = z.infer<
  typeof GenerateApplicationEssayDraftInputSchema
>;

const GenerateApplicationEssayDraftOutputSchema = z.object({
  essayDraft: z
    .string()
    .describe('The generated draft of the application essay.'),
});
export type GenerateApplicationEssayDraftOutput = z.infer<
  typeof GenerateApplicationEssayDraftOutputSchema
>;

export async function generateApplicationEssayDraft(
  input: GenerateApplicationEssayDraftInput
): Promise<GenerateApplicationEssayDraftOutput> {
  return generateApplicationEssayDraftFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateApplicationEssayDraftPrompt',
  input: {schema: GenerateApplicationEssayDraftInputSchema},
  output: {schema: GenerateApplicationEssayDraftOutputSchema},
  prompt: `You are an expert essay writer specializing in university application essays. Based on the prompt provided, generate a draft of the application essay.

Prompt: {{{prompt}}}`,
});

const generateApplicationEssayDraftFlow = ai.defineFlow(
  {
    name: 'generateApplicationEssayDraftFlow',
    inputSchema: GenerateApplicationEssayDraftInputSchema,
    outputSchema: GenerateApplicationEssayDraftOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

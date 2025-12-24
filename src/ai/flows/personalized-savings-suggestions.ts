'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized savings suggestions.
 *
 * The flow takes user income, spending habits, and time until retirement as input,
 * and returns personalized savings suggestions to help the user accelerate their path to financial independence.
 *
 * @interface PersonalizedSavingsSuggestionsInput - The input type for the personalizedSavingsSuggestions function.
 * @interface PersonalizedSavingsSuggestionsOutput - The output type for the personalizedSavingsSuggestions function.
 * @function personalizedSavingsSuggestions - The function that generates the personalized savings suggestions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedSavingsSuggestionsInputSchema = z.object({
  income: z
    .number()
    .describe('The user estimated annual gross income.'),
  spendingHabits: z
    .string()
    .describe(
      'A description of the user spending habits and expenses, including categories like housing, food, transportation, and entertainment.'
    ),
  yearsUntilRetirement: z
    .number()
    .describe('The number of years until the user plans to retire.'),
});
export type PersonalizedSavingsSuggestionsInput = z.infer<
  typeof PersonalizedSavingsSuggestionsInputSchema
>;

const PersonalizedSavingsSuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'A list of personalized savings suggestions tailored to the user income, spending habits, and time until retirement.'
    ),
});
export type PersonalizedSavingsSuggestionsOutput = z.infer<
  typeof PersonalizedSavingsSuggestionsOutputSchema
>;

export async function personalizedSavingsSuggestions(
  input: PersonalizedSavingsSuggestionsInput
): Promise<PersonalizedSavingsSuggestionsOutput> {
  return personalizedSavingsSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSavingsSuggestionsPrompt',
  input: {schema: PersonalizedSavingsSuggestionsInputSchema},
  output: {schema: PersonalizedSavingsSuggestionsOutputSchema},
  prompt: `You are a financial advisor specializing in retirement planning. Based on the user's income, spending habits, and time until retirement, provide personalized savings suggestions to help them accelerate their path to financial independence.\n\nIncome: {{income}}\nSpending Habits: {{spendingHabits}}\nYears Until Retirement: {{yearsUntilRetirement}}\n\nConsider various savings strategies, such as reducing expenses, increasing income, and optimizing investment allocations. Provide actionable steps that the user can take to improve their savings rate and achieve their financial goals.  Be specific and quantify all recommendations with numbers or percentages.\n\nSuggestions:`,
});

const personalizedSavingsSuggestionsFlow = ai.defineFlow(
  {
    name: 'personalizedSavingsSuggestionsFlow',
    inputSchema: PersonalizedSavingsSuggestionsInputSchema,
    outputSchema: PersonalizedSavingsSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

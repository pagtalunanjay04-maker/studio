'use server';

/**
 * @fileOverview An AI agent that predicts stock alerts based on historical sales data.
 *
 * - generateStockAlerts - A function that generates stock alerts for the admin.
 * - GenerateStockAlertsInput - The input type for the generateStockAlerts function.
 * - GenerateStockAlertsOutput - The return type for the generateStockAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStockAlertsInputSchema = z.object({
  historicalSalesData: z.string().describe('Historical sales data in JSON format.'),
  currentInventory: z.string().describe('Current inventory levels in JSON format.'),
  alertThreshold: z.number().describe('Threshold for low stock alerts (e.g., 0.2 for 20%).'),
});
export type GenerateStockAlertsInput = z.infer<typeof GenerateStockAlertsInputSchema>;

const GenerateStockAlertsOutputSchema = z.object({
  lowStockAlerts: z.string().describe('A JSON array of items predicted to run low on stock.'),
});
export type GenerateStockAlertsOutput = z.infer<typeof GenerateStockAlertsOutputSchema>;

export async function generateStockAlerts(input: GenerateStockAlertsInput): Promise<GenerateStockAlertsOutput> {
  return generateStockAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStockAlertsPrompt',
  input: {schema: GenerateStockAlertsInputSchema},
  output: {schema: GenerateStockAlertsOutputSchema},
  prompt: `You are an AI assistant that analyzes historical sales data and current inventory levels to predict items that are likely to run low on stock.

  Analyze the following data and generate a JSON array of items that are predicted to fall below the specified alert threshold.

  Historical Sales Data: {{{historicalSalesData}}}
  Current Inventory Levels: {{{currentInventory}}}
  Alert Threshold: {{{alertThreshold}}}

  Output only the JSON array of low stock alerts.
  `,
});

const generateStockAlertsFlow = ai.defineFlow(
  {
    name: 'generateStockAlertsFlow',
    inputSchema: GenerateStockAlertsInputSchema,
    outputSchema: GenerateStockAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

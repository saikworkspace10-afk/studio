
'use server';
/**
 * @fileOverview Implements the first step of the AI-Powered Root Cause Analysis flow: identifying potential causes.
 *
 * - aiPoweredRCA - A function that initiates the root cause analysis process.
 * - AIPoweredRCAInput - The input type for the aiPoweredRCA function.
 * - AIPoweredRCAOutput - The return type for the aiPoweredRCA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPoweredRCAInputSchema = z.object({
  siteId: z.string().describe('The ID of the site to perform root cause analysis on.'),
  anomalyDescription: z.string().optional().describe('A description of the anomaly detected.'),
});
export type AIPoweredRCAInput = z.infer<typeof AIPoweredRCAInputSchema>;

const AIPoweredRCAOutputSchema = z.object({
  causes: z.array(z.string()).describe('A list of possible root causes for the anomaly.'),
});
export type AIPoweredRCAOutput = z.infer<typeof AIPoweredRCAOutputSchema>;

export async function aiPoweredRCA(input: AIPoweredRCAInput): Promise<AIPoweredRCAOutput> {
  return aiPoweredRCAFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredRCAPrompt',
  input: {schema: AIPoweredRCAInputSchema},
  output: {schema: AIPoweredRCAOutputSchema},
  prompt: `You are an expert network engineer tasked with performing root cause analysis on network anomalies.

You are provided with the site ID and a description of the anomaly.

Site ID: {{{siteId}}}
Anomaly Description: {{{anomalyDescription}}}

Based on your knowledge and experience, identify the possible root causes of the anomaly.
Consider factors such as KPI metrics, alarms, neighbor cell relationships, and configuration differences.

Return a JSON object containing a list of possible root causes in the "causes" array.

Here is an example output:
{
  "causes": [
    "High user density and traffic load exceeding cell capacity.",
    "Interference from external sources or neighboring cells."
  ]
}

Make sure the output is valid JSON and can be parsed by Javascript's JSON.parse function.
`,
});

const aiPoweredRCAFlow = ai.defineFlow(
  {
    name: 'aiPoweredRCAFlow',
    inputSchema: AIPoweredRCAInputSchema,
    outputSchema: AIPoweredRCAOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);


'use server';
/**
 * @fileOverview Implements the AI-Powered Root Cause Analysis flow.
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
  actions: z.array(
    z.object({
      name: z.string().describe('The name of the action to take.'),
      type: z.string().describe('The type of action to take. Examples: "investigate", "adjust_tilt", "add_capacity"'),
      impact: z.string().describe('The expected impact of the action.'),
      confidence: z.number().describe('The confidence level in the action being effective (0-1).'),
    })
  ).describe('A list of recommended actions to resolve the issue.'),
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

Based on your knowledge and experience, identify the possible root causes of the anomaly and recommend actions to resolve the issue.
Consider factors such as KPI metrics, alarms, neighbor cell relationships, and configuration differences.

Return a JSON object containing a list of possible root causes and a list of recommended actions.
Each action should include a name, type, impact, and confidence level.

It is MANDATORY to return both a "causes" array and an "actions" array. The "actions" array must not be empty. Provide concrete steps.

Here is an example output:
{
  "causes": [
    "High user density and traffic load exceeding cell capacity.",
    "Interference from external sources or neighboring cells."
  ],
  "actions": [
    {
      "name": "Investigate backhaul for potential congestion",
      "type": "investigate",
      "impact": "Could alleviate latency and throughput issues if backhaul is the bottleneck.",
      "confidence": 0.85
    },
    {
      "name": "Adjust antenna tilt to optimize coverage",
      "type": "adjust_tilt",
      "impact": "May reduce interference and improve signal quality for targeted user areas.",
      "confidence": 0.75
    }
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

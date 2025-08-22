
'use server';
/**
 * @fileOverview Implements the second step of the AI-Powered Root Cause Analysis flow: recommending actions.
 *
 * - recommendActions - A function that recommends actions based on a list of causes.
 * - RecommendActionsInput - The input type for the recommendActions function.
 * - RecommendActionsOutput - The return type for the recommendActions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendActionsInputSchema = z.object({
  siteId: z.string().describe('The ID of the affected site.'),
  causes: z.array(z.string()).describe('A list of possible root causes for the anomaly.'),
});
export type RecommendActionsInput = z.infer<typeof RecommendActionsInputSchema>;

const RecommendActionsOutputSchema = z.object({
  actions: z.array(
    z.object({
      name: z.string().describe('The name of the action to take.'),
      type: z.string().describe('The type of action to take. Examples: "investigate", "adjust_tilt", "add_capacity"'),
      impact: z.string().describe('The expected impact of the action.'),
      confidence: z.number().describe('The confidence level in the action being effective (0-1).'),
    })
  ).describe('A list of recommended actions to resolve the issue.'),
});
export type RecommendActionsOutput = z.infer<typeof RecommendActionsOutputSchema>;

export async function recommendActions(input: RecommendActionsInput): Promise<RecommendActionsOutput> {
  return recommendActionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendActionsPrompt',
  input: {schema: RecommendActionsInputSchema},
  output: {schema: RecommendActionsOutputSchema},
  prompt: `You are an expert network engineer tasked with recommending actions to resolve network anomalies.

You are provided with a list of potential causes for an anomaly at a specific site. Based on these causes, recommend concrete actions to resolve the issue.

Site ID: {{{siteId}}}
Potential Causes:
{{#each causes}}
- {{{this}}}
{{/each}}


Return a JSON object containing a list of recommended actions in the "actions" array.
Each action should include a name, type, impact, and confidence level. The "actions" array must not be empty.

Here is an example output:
{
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

const recommendActionsFlow = ai.defineFlow(
  {
    name: 'recommendActionsFlow',
    inputSchema: RecommendActionsInputSchema,
    outputSchema: RecommendActionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

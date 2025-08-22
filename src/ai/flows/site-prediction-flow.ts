'use server';
/**
 * @fileOverview A Genkit flow for predicting future site congestion.
 * 
 * - predictSiteCongestion: A function that analyzes site data to predict future hotspots.
 * - PredictSiteCongestionInput: The input type for the predictSiteCongestion function.
 * - PredictSiteCongestionOutput: The return type for the predictSiteCongestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SiteMetricSchema = z.object({
    site_id: z.string().describe('The unique identifier for the cell site.'),
    prb_util_percent: z.number().describe('The current Physical Resource Block (PRB) utilization percentage.'),
    throughput_mbps: z.number().describe('The current average data throughput in Mbps.'),
    latency_ms: z.number().describe('The current average latency in milliseconds.'),
});

const PredictSiteCongestionInputSchema = z.object({
  region: z.string().describe('The geographical region being analyzed (e.g., "Mumbai_BKC").'),
  sites: z.array(SiteMetricSchema).describe('An array of current metric data for all sites in the region.'),
});
export type PredictSiteCongestionInput = z.infer<typeof PredictSiteCongestionInputSchema>;

const PredictedCongestionSchema = z.object({
  siteId: z.string().describe('The ID of the site predicted to have future congestion.'),
  reason: z.string().describe('A clear, concise explanation for why this site was flagged for future congestion.'),
  confidence: z.number().min(0).max(1).describe('The confidence level of the prediction, from 0.0 to 1.0.'),
});

const PredictSiteCongestionOutputSchema = z.object({
  congestedSites: z.array(PredictedCongestionSchema).describe('A list of sites that are predicted to become congested.'),
});
export type PredictSiteCongestionOutput = z.infer<typeof PredictSiteCongestionOutputSchema>;


export async function predictSiteCongestion(input: PredictSiteCongestionInput): Promise<PredictSiteCongestionOutput> {
  return predictSiteCongestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictSiteCongestionPrompt',
  input: { schema: PredictSiteCongestionInputSchema },
  output: { schema: PredictSiteCongestionOutputSchema },
  prompt: `You are an expert telecom network planning AI. Your task is to predict future network congestion hotspots for the next 24 hours based on the provided current site metrics for the '{{region}}' region.

Analyze the list of all sites and their current metrics. Based on your general knowledge of network traffic patterns (e.g., business districts being busy during work hours, residential areas in the evening, special events), identify up to 3 sites that are most likely to experience high PRB utilization (>80%) or significant service degradation in the near future, even if their current metrics are not critical.

For each site you predict will become congested, you must provide:
1.  **siteId**: The ID of the site.
2.  **reason**: A brief, specific reason for the prediction. Do not repeat the site ID or its current metrics in the reason. For example: "This site is in a major business district and is likely to see a surge in traffic during upcoming business hours," or "The low throughput relative to its neighbors suggests a potential backhaul issue that will worsen with increased traffic."
3.  **confidence**: Your confidence in this prediction, from 0.0 to 1.0.

Do not flag sites that are already critically congested unless you expect their situation to significantly worsen. Focus on predicting *future* problems.

Current site data:
{{#each sites}}
- Site ID: {{site_id}}, PRB Usage: {{prb_util_percent}}%, Throughput: {{throughput_mbps}} Mbps, Latency: {{latency_ms}} ms
{{/each}}

Return a JSON object containing a list of predicted congested sites under the key "congestedSites". If no sites are predicted to be at risk, return an empty list.
`,
});


const predictSiteCongestionFlow = ai.defineFlow(
  {
    name: 'predictSiteCongestionFlow',
    inputSchema: PredictSiteCongestionInputSchema,
    outputSchema: PredictSiteCongestionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

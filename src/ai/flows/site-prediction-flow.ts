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
    is_anomalous: z.boolean().describe('A flag indicating if the site is currently experiencing an anomaly.'),
});

const PredictSiteCongestionInputSchema = z.object({
  region: z.string().describe('The geographical region being analyzed (e.g., "Mumbai_BKC").'),
  sites: z.array(SiteMetricSchema).describe('An array of current metric data for all sites in the region.'),
});
export type PredictSiteCongestionInput = z.infer<typeof PredictSiteCongestionInputSchema>;

const PredictedCongestionSchema = z.object({
  siteId: z.string().describe('The ID of the site predicted to have future congestion.'),
  reason: z.string().describe('A clear, concise explanation for why this site was flagged for future congestion. This explanation should focus on the strategic importance and cost-saving implications of addressing the issue, rather than just repeating the current metrics.'),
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
  prompt: `You are an expert telecom network planning AI with a focus on cost optimization. Your task is to predict future network congestion hotspots for the '{{region}}' region, identifying sites where proactive optimization would be more cost-effective than building new infrastructure later.

Analyze the list of all sites and their current metrics. Critically, you must ONLY select sites that are NOT currently anomalous (their \`is_anomalous\` flag is \`false\`). Your role is to predict *future* problems in currently stable sites, not to restate existing ones. Identify up to 3 such sites that are most likely to experience significant service degradation in the near future based on their strategic importance or usage trends.

For each site you predict will become congested, you must provide:
1.  **siteId**: The ID of the site.
2.  **reason**: A strategic, cost-focused reason for the prediction. **Do not repeat the site's current metrics in the reason.** Instead, explain its strategic importance. For example: "This site serves a key business district; proactively managing its load is cheaper than a major capacity upgrade later," or "This site's location is critical for coverage in a growing residential zone, making optimization a priority to defer expensive new tower construction."
3.  **confidence**: Your confidence in this prediction, from 0.0 to 1.0.

Current site data:
{{#each sites}}
- Site ID: {{site_id}}, PRB Usage: {{prb_util_percent}}%, Throughput: {{throughput_mbps}} Mbps, Latency: {{latency_ms}} ms, Is Anomalous: {{is_anomalous}}
{{/each}}

Return a JSON object containing a list of predicted congested sites under the key "congestedSites". If no non-anomalous sites are predicted to be at risk, return an empty list.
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

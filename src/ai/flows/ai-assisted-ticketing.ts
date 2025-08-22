
'use server';
/**
 * @fileOverview A flow for generating AI-assisted tickets based on RCA results.
 *
 * - generateTicket - A function that generates a ticket summary and recommended steps.
 * - GenerateTicketInput - The input type for the generateTicket function.
 * - GenerateTicketOutput - The return type for the generateTicket function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTicketInputSchema = z.object({
  rcaSummary: z.string().describe('A summary of the root cause analysis results.'),
  recommendedActions: z.string().describe('Recommended actions to resolve the issue.'),
  siteId: z.string().describe('The ID of the affected site.'),
});
export type GenerateTicketInput = z.infer<typeof GenerateTicketInputSchema>;

const GenerateTicketOutputSchema = z.object({
  ticketTitle: z.string().describe('A concise title for the ticket.'),
  ticketDescription: z.string().describe('A detailed description of the issue and recommended steps.'),
});
export type GenerateTicketOutput = z.infer<typeof GenerateTicketOutputSchema>;

export async function generateTicket(input: GenerateTicketInput): Promise<GenerateTicketOutput> {
  return generateTicketFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTicketPrompt',
  input: {schema: GenerateTicketInputSchema},
  output: {schema: GenerateTicketOutputSchema},
  prompt: `You are an experienced NOC engineer tasked with creating tickets based on root cause analysis (RCA) results.

  Based on the following RCA summary, recommended actions, and site ID, generate a ticket title and description.

  RCA Summary: {{{rcaSummary}}}
  Recommended Actions: {{{recommendedActions}}}
  Site ID: {{{siteId}}}

  Be clear, concise, and provide actionable steps for resolving the issue.

  Here is an example output:
  {
    "ticketTitle": "High Latency Issue at Site ABC-123",
    "ticketDescription": "Root cause analysis indicates a potential backhaul congestion issue at site ABC-123.
      Recommended actions include:\n      1. Investigate backhaul utilization.\n      2. Consider rerouting traffic to an alternate path.\n      3. Escalate to the network operations team if the issue persists."
  }

  Return a JSON object with the keys \"ticketTitle\" and \"ticketDescription\".
  The ticketDescription should contain the summary, and the recommended actions in a numbered list.
  Ensure the ticketDescription contains the Site ID.
  The output must be valid JSON.
  `, // Ensure output is valid JSON
});

const generateTicketFlow = ai.defineFlow(
  {
    name: 'generateTicketFlow',
    inputSchema: GenerateTicketInputSchema,
    outputSchema: GenerateTicketOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

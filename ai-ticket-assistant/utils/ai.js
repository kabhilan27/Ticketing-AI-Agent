import { createAgent, gemini } from "@inngest/agent-kit";

const analyzeTicket = async (ticket) => {
  const supportAgent = createAgent({
    model: gemini({
      model: "gemini-1.5-flash-8b",
      apiKey: process.env.GEMINI_API_KEY,
    }),
    name: "AI Ticket Triage Assistant",
    system: `You are an expert AI assistant that processes technical support tickets.

Your job is to:
1. Summarize the issue.
2. Estimate its priority.
3. Provide helpful notes and resource links.
4. List relevant technical skills.

IMPORTANT:
- Respond with ONLY valid raw JSON.
- No markdown, no code fences, no extra text.`,
  });

  try {
    const response = await supportAgent.run(`
Analyze the following support ticket and return ONLY a valid JSON object:

{
  "summary": "Short summary",
  "priority": "low | medium | high",
  "helpfulNotes": "Detailed technical explanation",
  "relatedSkills": ["Skill1", "Skill2"]
}

Ticket:
Title: ${ticket.title}
Description: ${ticket.description}
`);

    const raw = response?.output?.[0]?.context;
    if (!raw) return null;

    // Defensive parsing (handles accidental markdown too)
    const match = raw.match(/```json\s*([\s\S]*?)\s*```/i);
    const jsonString = match ? match[1] : raw.trim();

    return JSON.parse(jsonString);
  } catch (error) {
    console.error("❌ AI parsing failed:", error.message);
    return null;
  }
};

export default analyzeTicket;

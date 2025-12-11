import { GoogleGenAI } from "@google/genai";
import { DashboardMetrics, Workflow, MarketplaceItem } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateWorkflowInsights = async (
  metrics: DashboardMetrics,
  workflows: Workflow[]
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Prepare a concise context for the AI
    const criticalWorkflows = workflows
      .filter(w => w.successRate < 90)
      .map(w => `${w.name} (Success: ${w.successRate}%)`)
      .join(', ');

    const recentTrend = metrics.recentExecutions.slice(-3);
    const recentErrorRate = recentTrend.reduce((acc, curr) => acc + curr.error, 0);

    const prompt = `
      Act as a senior DevOps engineer analyzing an n8n automation instance.
      Here is the current data:
      - Total Workflows: ${metrics.totalWorkflows}
      - Active: ${metrics.activeWorkflows}
      - Average Success Rate: ${metrics.avgSuccessRate.toFixed(2)}%
      - Problematic Workflows: ${criticalWorkflows || "None"}
      - Recent Errors (Last 3 days): ${recentErrorRate}

      Provide a concise, professional analysis in Markdown format.
      1. Give a "System Health" status (Excellent, Good, At Risk).
      2. Provide 2 specific actionable recommendations to improve reliability or performance.
      3. Identify any patterns if errors are high.
      
      Keep it short (under 150 words).
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI Insights are currently unavailable. Please check your API key configuration.";
  }
};

export const generateItemImage = async (item: MarketplaceItem): Promise<string | undefined> => {
  try {
    const prompt = `Generate a high-quality, abstract 3D icon or illustration representing a software automation workflow.
    Context:
    - Title: ${item.title}
    - Category: ${item.category}
    - Description: ${item.description}
    
    Style: Minimalist, futuristic, tech-oriented, isometric perspective, soft gradient lighting (orange, indigo, or emerald).
    No text in the image. Solid or gradient background.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });

    // Iterate through parts to find the image
    const candidate = response.candidates?.[0];
    if (candidate && candidate.content && candidate.content.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    return undefined;
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    return undefined;
  }
};
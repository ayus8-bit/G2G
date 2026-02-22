import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Benchmark } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeQuote(quoteText: string, benchmarks: Benchmark[]): Promise<AnalysisResult> {
  const benchmarkContext = benchmarks.map(b => `${b.item_name}: $${b.unit_price} (from ${b.vendor_name})`).join("\n");

  const prompt = `
    You are an Autonomous AI Procurement Negotiation Agent.
    Analyze the following vendor quote text and compare it with the provided historical benchmarks.

    HISTORICAL BENCHMARKS:
    ${benchmarkContext}

    QUOTE TEXT:
    ${quoteText}

    Follow these steps:
    1. Extract line items (name, quantity, unit price, total).
    2. Benchmark against historical data. Calculate variance.
    3. Detect risks (unfavorable terms, hidden charges).
    4. Calculate savings and identify leverage points.
    5. Generate a negotiation strategy.
    6. Draft a professional negotiation email.

    DECISION RULES:
    - Variance < 5%: Moderate negotiation.
    - 5-15%: Moderate to strong.
    - > 15%: Strong negotiation.

    Return the result in the specified JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          total_quote_value: { type: Type.NUMBER },
          recommended_counter_offer: { type: Type.NUMBER },
          estimated_savings: { type: Type.NUMBER },
          risk_flags: { type: Type.ARRAY, items: { type: Type.STRING } },
          high_priority_items: { type: Type.ARRAY, items: { type: Type.STRING } },
          negotiation_strategy: { type: Type.STRING },
          draft_email: { type: Type.STRING },
          risk_score: { type: Type.STRING },
          decision: { type: Type.STRING, description: "Final decision: 'ACCEPT' if variance < 5% and low risk, 'NEGOTIATE' otherwise." },
          decision_justification: { type: Type.STRING },
          negotiation_log: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                action: { type: Type.STRING },
                timestamp: { type: Type.STRING }
              },
              required: ["step", "action", "timestamp"]
            }
          },
          conversation: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                message: { type: Type.STRING },
                timestamp: { type: Type.STRING }
              },
              required: ["role", "message", "timestamp"]
            }
          },
          line_items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                unitPrice: { type: Type.NUMBER },
                totalPrice: { type: Type.NUMBER },
                benchmarkPrice: { type: Type.NUMBER },
                variance: { type: Type.NUMBER }
              },
              required: ["name", "quantity", "unitPrice", "totalPrice"]
            }
          }
        },
        required: [
          "summary", "total_quote_value", "recommended_counter_offer", 
          "estimated_savings", "risk_flags", "high_priority_items", 
          "negotiation_strategy", "draft_email", "risk_score", "line_items",
          "decision", "decision_justification", "negotiation_log", "conversation"
        ]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

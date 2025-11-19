
import { GoogleGenAI } from "@google/genai";
import { GamePhase, StaticScenario } from "../types";

const apiKey = process.env.API_KEY;
// Initialize conditionally
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey: apiKey });
}

const MODEL_NAME = 'gemini-2.5-flash';

// --- STATIC FALLBACK DATA (For Offline Mode) ---
const FALLBACK_SCENARIOS: StaticScenario[] = [
  { phase: GamePhase.EARLY_GAME, text: "Your tribe lost immunity. The consensus target is the 'weakest' player, but they are loyal to you. A rival alliance is targeting them. If you vote with the group, you lose a number. If you save them, you expose your alliance. What do you do?" },
  { phase: GamePhase.EARLY_GAME, text: "You find a clue to an idol near the water well, but the tribe 'provider' is walking up the path behind you. You have 5 seconds. Do you grab it and risk being seen, or cover it up and hope to return later?" },
  { phase: GamePhase.SWAP, text: "You are swapped to a new tribe where you are down 2-4 in numbers. The majority alliance seems tight, but one of them is visibly annoyed by their leader. Do you approach the annoyed player immediately, or wait for them to come to you?" },
  { phase: GamePhase.MERGE, text: "It's the merge feast. You see two players from opposing original tribes whispering while sharing food. Do you interrupt them politely, watch from a distance, or start a counter-conversation to distract others?" },
  { phase: GamePhase.END_GAME, text: "Final 5. You have the immunity necklace. The biggest jury threat is vulnerable, but they are your closest friend in the game. If you cut them, the jury might respect the move but hate the betrayal. If you keep them, they likely beat you. What is your move?" }
];

const FALLBACK_ADVICE = [
  "In this phase, perception is reality. If you are quiet, you are scheming. If you are loud, you are annoying. Find the middle ground.",
  "Check the tree mail yourself. Never rely on second-hand information.",
  "When people are hungry, they are irritable. Be the person who makes the rice, not the person who complains about it.",
  "Count the votes. Then count them again. Then assume someone is lying.",
  "A 3-person alliance is stronger than a 2-person alliance, but harder to keep secret."
];

const getSystemInstruction = (phase: GamePhase) => `
You are an elite Survivor strategist and coach, specifically tailored for 'Survivor Québec'. 
CURRENT GAME PHASE: ${phase}
GUIDELINES:
1. Be direct, strategic, and sometimes Machiavellian.
2. Focus on the 'Three Pillars': Outwit (Social), Outplay (Challenges/Camp), Outlast (Endurance).
3. Adapt advice to: ${phase}.
`;

export const chatWithAdvisor = async (history: { role: string, text: string }[], message: string, phase: GamePhase): Promise<string> => {
  if (!ai) return `[OFFLINE MODE] Strategic advice: ${FALLBACK_ADVICE[Math.floor(Math.random() * FALLBACK_ADVICE.length)]} (API Key missing)`;
  
  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: { systemInstruction: getSystemInstruction(phase) },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.text }] }))
    });
    const result = await chat.sendMessage({ message });
    return result.text || "The signal is weak.";
  } catch (error) {
    console.warn("Using offline fallback due to error", error);
    return `[OFFLINE MODE] ${FALLBACK_ADVICE[Math.floor(Math.random() * FALLBACK_ADVICE.length)]}`;
  }
};

export const generateScenario = async (phase: GamePhase): Promise<string> => {
  // 50% chance to use static content even if online, to save tokens and ensure variety, 
  // or 100% if offline.
  if (!ai || Math.random() > 0.7) {
    const relevant = FALLBACK_SCENARIOS.filter(s => s.phase === phase);
    const scenario = relevant.length > 0 
      ? relevant[Math.floor(Math.random() * relevant.length)] 
      : FALLBACK_SCENARIOS[Math.floor(Math.random() * FALLBACK_SCENARIOS.length)];
    return scenario.text;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a difficult, high-stakes Survivor scenario specifically for the '${phase}'. Concise (under 80 words). End with 'What do you do?'`,
      config: { systemInstruction: getSystemInstruction(phase) }
    });
    return response.text || FALLBACK_SCENARIOS[0].text;
  } catch (error) {
    return FALLBACK_SCENARIOS.find(s => s.phase === phase)?.text || FALLBACK_SCENARIOS[0].text;
  }
};

export const evaluateMove = async (scenario: string, userAction: string, phase: GamePhase): Promise<string> => {
  if (!ai) {
    return "### Offline Analysis\n\nSince we are operating in offline mode, I cannot analyze your specific text response deeply.\n\n**General Rule:**\n* Does this move increase your options next turn?\n* Does it lower your threat level?\n* **Verdict:** If yes to both, it's a good move. If no, reconsider.";
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Phase: ${phase}\nScenario: ${scenario}\n\nPlayer Action: ${userAction}\n\nEvaluate this move. Give it a score out of 10 and explain the potential fallout.`,
      config: { systemInstruction: getSystemInstruction(phase) }
    });
    return response.text || "Analysis unavailable.";
  } catch (error) {
    return "Could not connect to the jury house for evaluation.";
  }
};

export const getWikiContent = async (topic: string): Promise<string> => {
  // Hardcoded backups for common wiki topics
  if (!ai) {
    if (topic.includes("fire")) return "### Fire Making (Offline)\n* **Materials:** Tinder (dry grass/shavings), Kindling (twigs), Fuel (logs).\n* **Structure:** Tipi or Log Cabin.\n* **Technique:** Strike flint close to tinder. Don't smother the spark. Blow gently.";
    if (topic.includes("shelter")) return "### Shelter (Offline)\n* **Location:** Flat, dry, away from tide line and falling coconuts.\n* **Bed:** Raised off ground (bamboo/logs) to avoid bugs/heat loss.\n* **Roof:** Overlap leaves like shingles, bottom to top.";
    return "### Survival Guide (Offline)\n\n* **Rule of 3:** 3 minutes without air, 3 hours without shelter, 3 days without water, 3 weeks without food.\n* **Prioritize:** Shelter first, then Water, then Fire, then Food.";
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Provide a concise guide on: ${topic}. Bullet points. Tropical setting.`,
      config: { systemInstruction: "You are a survival expert." }
    });
    return response.text || "Info unavailable.";
  } catch (error) {
    return "Offline database: Topic not found.";
  }
};

export const getPhaseBriefing = async (phase: GamePhase): Promise<string> => {
  if (!ai) {
    return `### ${phase} Briefing (Offline)\n\n* **Focus:** Establish your baseline social connections.\n* **Risk:** Do not isolate yourself, but do not be too bossy.\n* **Task:** Observe the dynamics. Who is paired with whom?`;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `3-bullet point executive summary of strategic priorities for a player in '${phase}' of Survivor Québec.`,
      config: { systemInstruction: getSystemInstruction(phase) }
    });
    return response.text || "Briefing unavailable.";
  } catch (error) {
    return "Briefing unavailable in offline mode.";
  }
};

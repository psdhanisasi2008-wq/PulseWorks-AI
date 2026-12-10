import express from "express";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

router.post("/analyze", (req, res) => {
    const { prompt, tasks } = req.body;

    if (!prompt || !prompt.trim()) {
        return res.status(400).json({
            message: "Please enter a prompt"
        });
    }

    if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
            message: "Gemini API key is missing"
        });
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const taskContext = Array.isArray(tasks)
        ? JSON.stringify(tasks)
        : "No task information provided";

    const fullPrompt = `
You are the AI assistant for PulseWorks, an AI task management workspace.

User request:
${prompt}

Workspace task information:
${taskContext}

Analyse the information and provide a clear, useful response.
`;

    ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: fullPrompt
    })
    .then((response) => {
        res.status(200).json({
            analysis: response.text
        });
    })
    .catch((error) => {
        console.error("Gemini error:", error);

        res.status(500).json({
            message: "AI analysis failed. Please try again."
        });
    });
});

export default router;
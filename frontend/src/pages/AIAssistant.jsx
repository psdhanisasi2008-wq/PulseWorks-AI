
import { useState } from "react";
import api from "../api";

function AIAssistant() {
    const [prompt, setPrompt] = useState("");
    const [analysis, setAnalysis] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const generateAnalysis = () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt first.");
            return;
        }

        setLoading(true);
        setError("");
        setAnalysis("");

        api.post("/ai/analyze", {
            prompt: prompt,
            tasks: []
        })
        .then((response) => {
            setAnalysis(response.data.analysis);
        })
        .catch((error) => {
            setError(
                error.response?.data?.message ||
                "Unable to generate analysis. Please try again."
            );
        })
        .finally(() => {
            setLoading(false);
        });
    };

    return (
        <div className="ai-assistant-page">
            <div className="ai-assistant-header">
                <h1>AI Assistant</h1>
                <p>Get intelligent insights and analysis for your workspace.</p>
            </div>

            <div className="ai-assistant-card">
                <h2>Generate Analysis</h2>
                <p>Enter your prompt below to get AI-powered insights.</p>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask AI to analyse your tasks, productivity, or workspace..."
                />

                <button
                    onClick={generateAnalysis}
                    disabled={loading}
                >
                    {loading ? "Generating..." : "Generate Analysis"}
                </button>

                {error && (
                    <p className="ai-error">{error}</p>
                )}

                {analysis && (
                    <div className="ai-analysis-result">
                        <h3>AI Analysis</h3>
                        <p>{analysis}</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AIAssistant;

import React, { useState } from 'react';
import { Sparkles, RefreshCcw, Loader2 } from 'lucide-react';
import { generateWorkflowInsights } from '../services/geminiService';
import { DashboardMetrics, Workflow } from '../types';
import ReactMarkdown from 'react-markdown';

interface AIInsightsPanelProps {
  metrics: DashboardMetrics | null;
  workflows: Workflow[];
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ metrics, workflows }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!metrics) return;
    setLoading(true);
    const result = await generateWorkflowInsights(metrics, workflows);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-950 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl border border-indigo-900/50">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-400/30">
            <Sparkles className="w-5 h-5 text-indigo-300" />
          </div>
          <h2 className="text-lg font-semibold text-indigo-100">Gemini Intelligence</h2>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={loading || !metrics}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors text-white shadow-lg shadow-indigo-900/20"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCcw className="w-3 h-3" />}
          {insight ? 'Refresh Analysis' : 'Analyze Data'}
        </button>
      </div>

      <div className="relative z-10 min-h-[120px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full py-8 space-y-3 opacity-70">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            <p className="text-sm font-light text-indigo-200">Analyzing workflow patterns...</p>
          </div>
        ) : insight ? (
          <div className="prose prose-invert prose-sm max-w-none text-slate-300">
            <ReactMarkdown>{insight}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-6 text-center text-slate-400 border border-dashed border-slate-700 rounded-xl bg-slate-900/30">
            <p className="text-sm">Click "Analyze Data" to unlock AI-driven insights about your n8n instance performance.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
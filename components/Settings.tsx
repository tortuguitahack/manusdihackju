import React, { useState, useEffect } from 'react';
import { Save, Server, Shield, CheckCircle2, AlertCircle, Loader2, Unplug } from 'lucide-react';
import { N8NConfig } from '../types';
import { testConnection } from '../services/n8nService';

const Settings: React.FC = () => {
  const [config, setConfig] = useState<N8NConfig>({ baseUrl: '', apiKey: '' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const savedConfig = localStorage.getItem('n8n_config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
    setStatus('idle');
  };

  const handleSave = async () => {
    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      // Basic Validation
      let url = config.baseUrl.trim();
      if (url.endsWith('/')) url = url.slice(0, -1); // Remove trailing slash
      
      const cleanConfig = { ...config, baseUrl: url };
      
      const isConnected = await testConnection(cleanConfig);
      
      if (isConnected) {
        localStorage.setItem('n8n_config', JSON.stringify(cleanConfig));
        setConfig(cleanConfig);
        setStatus('success');
        setMessage('Successfully connected to N8N instance.');
      } else {
        setStatus('error');
        setMessage('Could not connect. Please check your URL and API Key.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Connection failed. Ensure CORS is enabled on your N8N instance.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    localStorage.removeItem('n8n_config');
    setConfig({ baseUrl: '', apiKey: '' });
    setStatus('idle');
    setMessage('Configuration removed. Reverting to mock data.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10 flex items-start gap-6">
           <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
              <Server className="w-8 h-8 text-indigo-300" />
           </div>
           <div>
             <h1 className="text-3xl font-bold mb-2">N8N API Configuration</h1>
             <p className="text-indigo-200 max-w-xl">
               Connect your dashboard to your live N8N instance to visualize real-time workflows and execution data.
               If not connected, the dashboard runs in Demo Mode.
             </p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-lg p-8">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-500" />
              Connection Credentials
            </h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">N8N Base URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">https://</span>
                  <input
                    type="text"
                    name="baseUrl"
                    value={config.baseUrl.replace('https://', '').replace('http://', '')}
                    onChange={handleChange}
                    placeholder="n8n.your-domain.com"
                    className="w-full pl-16 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono text-sm text-slate-200 placeholder-slate-600"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">The root URL of your N8N instance (without /webhook or /api).</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">API Key</label>
                <input
                  type="password"
                  name="apiKey"
                  value={config.apiKey}
                  onChange={handleChange}
                  placeholder="n8n_api_..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono text-sm text-slate-200 placeholder-slate-600"
                />
                <p className="text-xs text-slate-500 mt-2">Found in N8N Settings {'>'} API.</p>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 {status === 'success' && (
                    <div className="flex items-center gap-2 text-green-400 text-sm font-medium bg-green-900/20 px-3 py-1.5 rounded-lg border border-green-900/50">
                      <CheckCircle2 className="w-4 h-4" />
                      {message}
                    </div>
                 )}
                 {status === 'error' && (
                    <div className="flex items-center gap-2 text-rose-400 text-sm font-medium bg-rose-900/20 px-3 py-1.5 rounded-lg border border-rose-900/50">
                      <AlertCircle className="w-4 h-4" />
                      {message}
                    </div>
                 )}
              </div>
              
              <div className="flex gap-3">
                 {localStorage.getItem('n8n_config') && (
                   <button 
                     onClick={handleDisconnect}
                     className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-400 font-medium hover:bg-slate-800 hover:text-white transition-all flex items-center gap-2"
                   >
                     <Unplug className="w-4 h-4" />
                     Disconnect
                   </button>
                 )}
                 <button 
                   onClick={handleSave}
                   disabled={loading || !config.baseUrl || !config.apiKey}
                   className={`px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/40 disabled:opacity-50 disabled:cursor-not-allowed`}
                 >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   {loading ? 'Testing...' : 'Save & Connect'}
                 </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-indigo-950/30 rounded-2xl p-6 border border-indigo-900/50">
              <h4 className="font-bold text-indigo-300 mb-2">Why connect?</h4>
              <ul className="space-y-3 text-sm text-indigo-200/80">
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  View real-time execution success/failure rates.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  Monitor active vs inactive workflows.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  AI analysis of actual error patterns.
                </li>
              </ul>
           </div>
           
           <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-sm text-slate-400">
             <p className="font-semibold text-slate-300 mb-2">Troubleshooting CORS</p>
             <p className="mb-2">If connection fails, you may need to enable CORS on your N8N self-hosted instance.</p>
             <code className="block bg-black text-slate-300 p-3 rounded-lg font-mono text-xs overflow-x-auto border border-slate-800">
               export N8N_EDITOR_BASE_URL=https://your-domain.com<br/>
               export N8N_CORS_ORIGIN=*
             </code>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, XCircle, Play, Layers, PieChart as PieChartIcon } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import StatCard from './StatCard';
import AIInsightsPanel from './AIInsightsPanel';
import { getDashboardMetrics, getWorkflows } from '../services/n8nService';
import { DashboardMetrics, Workflow } from '../types';

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [m, w] = await Promise.all([getDashboardMetrics(), getWorkflows()]);
      setMetrics(m);
      setWorkflows(w);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-full w-full min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Process data for charts
  const topWorkflows = [...workflows]
    .sort((a, b) => b.totalExecutions - a.totalExecutions)
    .slice(0, 5)
    .map(w => ({
      name: w.name.length > 15 ? w.name.substring(0, 15) + '...' : w.name,
      executions: w.totalExecutions,
      success: w.successRate
    }));

  const tagCounts: { [key: string]: number } = {};
  workflows.forEach(w => {
    w.tags.forEach(t => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });
  
  const pieData = Object.keys(tagCounts)
    .map(key => ({ name: key, value: tagCounts[key] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const PIE_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6'];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Workflows" 
          value={metrics.totalWorkflows} 
          icon={<Activity className="w-6 h-6" />}
          trend="+2 this week"
          trendUp={true}
        />
        <StatCard 
          label="Active Workflows" 
          value={metrics.activeWorkflows} 
          icon={<Play className="w-6 h-6" />}
          trend={`${Math.round((metrics.activeWorkflows / metrics.totalWorkflows) * 100)}% utilization`}
          trendUp={true}
        />
        <StatCard 
          label="Success Rate" 
          value={`${metrics.avgSuccessRate.toFixed(1)}%`} 
          icon={<CheckCircle2 className="w-6 h-6" />}
          trend={metrics.avgSuccessRate > 90 ? "Healthy" : "Attention Needed"}
          trendUp={metrics.avgSuccessRate > 90}
        />
        <StatCard 
          label="Total Executions" 
          value={metrics.totalExecutions.toLocaleString()} 
          icon={<Layers className="w-6 h-6" />}
          trend="Lifetime"
          trendUp={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Area Chart */}
        <div className="lg:col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-100">Execution Volume</h3>
              <p className="text-xs text-slate-400">Daily success vs error rates over the last 14 days</p>
            </div>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-md border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Success
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-md border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Error
              </span>
            </div>
          </div>
          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.recentExecutions} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 11, fill: '#64748b'}}
                  dy={10}
                  tickFormatter={(value) => value.split('-').slice(1).join('/')}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 11, fill: '#64748b'}} 
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#0f172a', 
                    borderRadius: '12px', 
                    border: '1px solid #1e293b', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)', 
                    fontSize: '12px',
                    color: '#e2e8f0'
                  }}
                  cursor={{stroke: '#334155', strokeDasharray: '4 4'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="success" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSuccess)" 
                  activeDot={{r: 6, strokeWidth: 0, fill: '#10b981'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="error" 
                  stroke="#f43f5e" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorError)" 
                  activeDot={{r: 6, strokeWidth: 0, fill: '#f43f5e'}}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Side Panel & Quick Stats */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <AIInsightsPanel metrics={metrics} workflows={workflows} />
          
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg flex-1">
             <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-900/30 p-2 rounded-lg text-blue-400 border border-blue-900/50">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-200">System Load</h3>
             </div>
             <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">CPU Usage</span>
                    <span className="font-medium text-slate-300">42%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[42%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Memory (RAM)</span>
                    <span className="font-medium text-slate-300">68%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 w-[68%] rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Webhook Rate</span>
                    <span className="font-medium text-slate-300">120/min</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[30%] rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart: Top Workflows */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg min-h-[350px]">
          <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Top Active Workflows
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topWorkflows} layout="vertical" margin={{ left: 0, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1e293b" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  width={120}
                  tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 500}} 
                />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{
                    backgroundColor: '#0f172a', 
                    borderRadius: '8px', 
                    border: '1px solid #1e293b', 
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)',
                    color: '#e2e8f0'
                  }}
                />
                <Bar dataKey="executions" name="Total Runs" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Distribution */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg min-h-[350px]">
          <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-orange-500" />
            Workflow Distribution by Category
          </h3>
          <div className="h-[250px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#0f172a', 
                    borderRadius: '8px', 
                    border: '1px solid #1e293b', 
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)',
                    color: '#e2e8f0'
                  }} 
                />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{fontSize: '12px', color: '#94a3b8'}}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
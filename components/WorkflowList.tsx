import React, { useEffect, useState } from 'react';
import { Play, Pause, Search, Tag, MoreHorizontal } from 'lucide-react';
import { getWorkflows } from '../services/n8nService';
import { Workflow, WorkflowStatus } from '../types';

const WorkflowList: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    getWorkflows().then(setWorkflows);
  }, []);

  const filteredWorkflows = workflows.filter(w => 
    w.name.toLowerCase().includes(filter.toLowerCase()) ||
    w.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Workflows</h2>
          <p className="text-slate-400 text-sm">Manage and monitor your automation pipelines</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search workflows..." 
            className="pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 w-full sm:w-64 placeholder-slate-500"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 border-b border-slate-800 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Tags</th>
                <th className="px-6 py-4">Performance</th>
                <th className="px-6 py-4">Last Run</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredWorkflows.map((workflow) => (
                <tr key={workflow.id} className="hover:bg-slate-800/50 transition-colors group">
                  <td className="px-6 py-4">
                    <button className={`p-2 rounded-lg transition-colors ${
                      workflow.status === WorkflowStatus.ACTIVE 
                      ? 'bg-green-900/30 text-green-400 border border-green-900/50' 
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}>
                      {workflow.status === WorkflowStatus.ACTIVE ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-200">{workflow.name}</div>
                    <div className="text-xs text-slate-500">ID: {workflow.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 flex-wrap">
                      {workflow.tags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 text-slate-400 border border-slate-700 text-xs font-medium">
                          <Tag className="w-3 h-3" /> {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-32">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-400">{workflow.successRate}%</span>
                        <span className="text-slate-600">{workflow.totalExecutions} runs</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            workflow.successRate > 90 ? 'bg-green-500' : workflow.successRate > 70 ? 'bg-yellow-500' : 'bg-red-500'
                          }`} 
                          style={{ width: `${workflow.successRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-400">
                      {new Date(workflow.lastExecution).toLocaleDateString()}
                    </span>
                    <span className="block text-xs text-slate-600">
                       {new Date(workflow.lastExecution).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-all">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredWorkflows.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            No workflows found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowList;
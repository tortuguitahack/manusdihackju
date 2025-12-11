import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, trendUp }) => {
  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg hover:shadow-xl hover:border-slate-700 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-400 mb-1">{label}</p>
          <h3 className="text-3xl font-bold text-slate-100">{value}</h3>
        </div>
        <div className="p-3 bg-slate-800 rounded-xl text-indigo-400 border border-slate-700">
          {icon}
        </div>
      </div>
      {trend && (
        <div className={`text-xs font-medium px-2 py-1 rounded-full inline-flex items-center gap-1 ${
          trendUp ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/50' : 'bg-rose-950/50 text-rose-400 border border-rose-900/50'
        }`}>
          {trend}
        </div>
      )}
    </div>
  );
};

export default StatCard;
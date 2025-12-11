import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import WorkflowList from './components/WorkflowList';
import Marketplace from './components/Marketplace';
import Settings from './components/Settings';
import { ViewState } from './types';
import { Bell } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.DASHBOARD);

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard />;
      case ViewState.WORKFLOWS:
        return <WorkflowList />;
      case ViewState.MARKETPLACE:
        return <Marketplace />;
      case ViewState.SETTINGS:
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex font-sans">
      <Sidebar currentView={currentView} setView={setView} />
      
      <main className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-8 py-4 flex items-center justify-between transition-all">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-slate-100 capitalize tracking-tight">
              {currentView.toLowerCase().replace('_', ' ')}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative group">
                <Bell className="w-5 h-5 text-slate-400 group-hover:text-white cursor-pointer transition-colors" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-900 animate-pulse"></span>
             </div>
             <div className="h-8 w-px bg-slate-800 mx-2"></div>
             <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-800 p-2 rounded-lg transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold text-xs shadow-md border-2 border-slate-900">
                  JD
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-bold text-slate-200 leading-none">John Developer</p>
                  <p className="text-[10px] text-slate-500 font-medium uppercase mt-1">Super Admin</p>
                </div>
             </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
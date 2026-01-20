
import React from 'react';

interface SidebarProps {
  activeTab: 'chat' | 'docs';
  setActiveTab: (tab: 'chat' | 'docs') => void;
  docCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, docCount }) => {
  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0">
      <div className="p-6">
        <div className="flex items-center gap-2 text-white mb-8">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span className="font-bold tracking-tight text-base">Financial Q&A Assistant</span>
        </div>

        <nav className="space-y-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'chat' ? 'bg-slate-800 text-white shadow-sm' : 'hover:bg-slate-800/50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span className="font-medium">Analysis Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'docs' ? 'bg-slate-800 text-white shadow-sm' : 'hover:bg-slate-800/50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span className="font-medium">Knowledge Base</span>
            {docCount > 0 && (
              <span className="ml-auto bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {docCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Metrics</p>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Hallucination Rate</span>
              <span className="text-emerald-400">&lt; 1.2%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>Retrieval Hit Rate</span>
              <span className="text-blue-400">+17%</span>
            </div>
            <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
              <div className="bg-blue-500 h-full w-[85%]"></div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase">MJ</div>
          <div>
            <p className="text-sm font-medium text-white leading-none">Madhan Jothimani</p>
            <p className="text-[10px] text-slate-500">Sr. AI Engineer</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

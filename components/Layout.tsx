
import React from 'react';

export const BottomNav: React.FC<{ activeTab: string; onTabChange: (tab: string) => void }> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'messages', icon: 'chat_bubble', label: 'Messages' },
    { id: 'list', icon: 'add', label: 'List', primary: true },
    { id: 'storage', icon: 'inventory_2', label: 'Storage' },
    { id: 'profile', icon: 'person', label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 max-w-md mx-auto">
      <div className="flex justify-around items-center h-[72px]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-all ${
              tab.primary ? '-mt-6' : ''
            } ${activeTab === tab.id ? 'text-primary' : 'text-slate-400'}`}
          >
            {tab.primary ? (
              <div className="size-14 rounded-full bg-primary shadow-lg shadow-primary/30 flex items-center justify-center text-white active:scale-95 transition-transform">
                <span className="material-symbols-outlined text-[28px]">{tab.icon}</span>
              </div>
            ) : (
              <span className={`material-symbols-outlined text-[24px] ${activeTab === tab.id ? 'filled-icon' : ''}`}>
                {tab.icon}
              </span>
            )}
            <span className={`text-[10px] font-semibold ${tab.primary ? 'mt-1' : ''}`}>{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="h-2 bg-transparent w-full"></div>
    </nav>
  );
};

export const ScreenWrapper: React.FC<{ children: React.ReactNode; showBottomNav?: boolean; activeTab?: string; onTabChange?: (tab: string) => void }> = ({ 
  children, 
  showBottomNav = false, 
  activeTab = 'home',
  onTabChange = () => {}
}) => {
  return (
    <div className="relative flex min-h-screen w-full flex-col max-w-md mx-auto bg-background-light dark:bg-background-dark border-x border-slate-200 dark:border-slate-800 shadow-2xl overflow-x-hidden">
      <main className={`flex-1 flex flex-col ${showBottomNav ? 'pb-24' : ''}`}>
        {children}
      </main>
      {showBottomNav && <BottomNav activeTab={activeTab} onTabChange={onTabChange} />}
    </div>
  );
};

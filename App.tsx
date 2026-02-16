
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ScreenWrapper } from './components/Layout';
import { MOCK_LISTINGS, MOCK_BOOKINGS } from './mockData';
import { Listing, Review, Conversation, Message } from './types';
import { getStorageAdvice, getChatResponse } from './geminiService';

// Helper for formatting currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount).replace('NGN', '₦');
};

// --- Sub-components ---

const NotificationModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
    <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl p-6 pb-12 animate-slide-up" onClick={e => e.stopPropagation()}>
      <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-6"></div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold dark:text-white">Notifications</h3>
        <button onClick={onClose} className="text-slate-500"><span className="material-symbols-outlined">close</span></button>
      </div>
      <div className="flex flex-col gap-4">
        {[
          { icon: 'celebration', title: 'Welcome to SpaceShare!', desc: 'Start earning by listing your extra space.', time: '2h ago' },
          { icon: 'info', title: 'Safety Tip', desc: 'Always meet in public places for item drop-offs.', time: '1d ago' }
        ].map((n, i) => (
          <div key={i} className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined">{n.icon}</span>
            </div>
            <div>
              <h4 className="font-bold text-sm dark:text-white">{n.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{n.desc}</p>
              <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AuthScreen: React.FC<{ onAuthSuccess: (email: string) => void; onBack: () => void }> = ({ onAuthSuccess, onBack }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('ss_users') || '[]');
    if (isLogin) {
      const user = users.find((u: any) => u.email === email && u.password === password);
      if (user) { onAuthSuccess(email); } 
      else { alert("Invalid email or password."); }
    } else {
      if (users.find((u: any) => u.email === email)) { alert("Email already registered."); } 
      else {
        const newUser = { email, password, name };
        users.push(newUser);
        localStorage.setItem('ss_users', JSON.stringify(users));
        onAuthSuccess(email);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-6 pt-12 animate-fade-in">
      <button onClick={onBack} className="self-start size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 mb-8">
        <span className="material-symbols-outlined">arrow_back</span>
      </button>
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold dark:text-white mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
        <p className="text-slate-500 dark:text-slate-400">{isLogin ? 'Sign in to access your stored spaces.' : 'Join the community today.'}</p>
      </div>
      <form onSubmit={handleAuth} className="flex flex-col gap-5">
        {!isLogin && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
            <input type="text" placeholder="John Doe" className="w-full h-14 px-5 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={name} onChange={e => setName(e.target.value)} required />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email</label>
          <input type="email" placeholder="name@example.com" className="w-full h-14 px-5 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
          <input type="password" placeholder="••••••••" className="w-full h-14 px-5 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="w-full h-14 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all mt-4">{isLogin ? 'Sign In' : 'Sign Up'}</button>
      </form>
      <button onClick={() => setIsLogin(!isLogin)} className="mt-8 text-sm font-bold text-slate-600 dark:text-slate-400">{isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}</button>
    </div>
  );
};

const WelcomeScreen: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => (
  <div className="flex flex-col min-h-screen p-4">
    <div className="relative w-full aspect-[4/5] max-h-[45vh] overflow-hidden rounded-2xl shadow-sm group">
      <div className="absolute inset-0 bg-center bg-no-repeat bg-cover transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1581404917879-53e19259fdda?auto=format&fit=crop&q=80&w=800")' }}></div>
      <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-2 pr-4 rounded-full flex items-center gap-2 shadow-lg">
        <div className="bg-primary text-white p-1.5 rounded-full flex items-center justify-center"><span className="material-symbols-outlined text-[20px]">inventory_2</span></div>
        <span className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">SpaceShare</span>
      </div>
    </div>
    <div className="flex flex-col items-center px-6 pt-10 text-center">
      <h1 className="text-slate-900 dark:text-white tracking-tight text-[32px] font-bold leading-[1.2] mb-3">Find Space. <br/> <span className="text-primary">Rent Space.</span></h1>
      <p className="text-slate-500 dark:text-slate-400 text-base font-medium leading-relaxed max-w-[320px]">The easiest way to monetize your extra room or find affordable local storage nearby.</p>
    </div>
    <div className="flex-1"></div>
    <div className="w-full flex flex-col gap-3 pb-8">
      <button onClick={onGetStarted} className="flex w-full items-center justify-center rounded-xl h-14 px-6 bg-primary text-white text-[17px] font-bold tracking-wide shadow-md">Get Started</button>
      <button onClick={onGetStarted} className="flex w-full items-center justify-center rounded-xl h-14 px-6 bg-primary/10 dark:bg-white/5 text-primary font-bold text-[17px]">I already have an account</button>
    </div>
  </div>
);

const HomeScreen: React.FC<{ 
  listings: Listing[];
  onListingSelect: (l: Listing) => void; 
  isDarkMode: boolean; 
  onToggleDarkMode: () => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onStartHosting: () => void;
  userName: string;
}> = ({ listings, onListingSelect, isDarkMode, onToggleDarkMode, favorites, onToggleFavorite, onStartHosting, userName }) => {
  const [viewMode, setViewMode] = useState<'find' | 'host'>('find');
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredListings = useMemo(() => {
    if (!searchQuery) return listings;
    const lower = searchQuery.toLowerCase();
    return listings.filter(l => l.title.toLowerCase().includes(lower) || l.type.toLowerCase().includes(lower) || l.location.toLowerCase().includes(lower));
  }, [searchQuery, listings]);

  const handleAiSearch = async () => {
    if (!searchQuery) return;
    setIsAiLoading(true);
    const advice = await getStorageAdvice(searchQuery);
    setAiAdvice(advice);
    setIsAiLoading(false);
  };

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-5 pt-12">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">Good Morning,</span>
            <h2 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">{userName}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onToggleDarkMode} className="p-2 rounded-full text-slate-600 dark:text-slate-300"><span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span></button>
            <button onClick={() => setShowNotifications(true)} className="p-2 rounded-full text-slate-600 dark:text-slate-300 relative"><span className="material-symbols-outlined">notifications</span><span className="absolute top-2.5 right-2.5 size-2 bg-red-500 rounded-full border-2 border-background-light dark:border-background-dark"></span></button>
            <div className="size-10 rounded-full bg-cover bg-center ml-1" style={{ backgroundImage: 'url("https://picsum.photos/id/64/100/100")' }}></div>
          </div>
        </div>
        <div className="flex h-12 w-full items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 p-1">
          <button onClick={() => setViewMode('find')} className={`flex-1 h-full rounded-lg text-sm font-semibold transition-all ${viewMode === 'find' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}>Find Space</button>
          <button onClick={() => setViewMode('host')} className={`flex-1 h-full rounded-lg text-sm font-semibold transition-all ${viewMode === 'host' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-600 dark:text-slate-400'}`}>Host Space</button>
        </div>
      </header>
      {viewMode === 'find' ? (
        <div className="p-5">
          <div className="flex w-full items-stretch rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
            <div className="flex items-center justify-center pl-4 pr-2 text-primary"><span className="material-symbols-outlined">search</span></div>
            <input className="flex w-full bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-400 text-base font-medium h-14" placeholder="What do you need to store?" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleAiSearch()} />
            <div className="flex items-center pr-2"><button onClick={handleAiSearch} disabled={isAiLoading} className="size-9 rounded-xl bg-primary text-white flex items-center justify-center"><span className={`material-symbols-outlined ${isAiLoading ? 'animate-spin' : ''}`}>{isAiLoading ? 'sync' : 'auto_awesome'}</span></button></div>
          </div>
          {aiAdvice && (
            <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-6 animate-fade-in relative">
              <button onClick={() => setAiAdvice(null)} className="absolute top-2 right-2 text-slate-400"><span className="material-symbols-outlined text-sm">close</span></button>
              <div className="flex items-center gap-2 text-primary font-bold text-sm mb-2"><span className="material-symbols-outlined text-sm">auto_awesome</span>AI Recommendation</div>
              <p className="text-slate-700 dark:text-slate-200 text-sm mb-2">You might need a <span className="font-bold">{aiAdvice.suggestedSize} {aiAdvice.suggestedType}</span>.</p>
              <div className="flex flex-wrap gap-2">{aiAdvice.recommendedFeatures.map((f: string) => <span key={f} className="text-[10px] font-bold uppercase tracking-wider bg-primary/20 text-primary px-2 py-1 rounded">{f}</span>)}</div>
            </div>
          )}
          <h3 className="text-slate-900 dark:text-white text-lg font-bold mb-4">Recommended for you</h3>
          <div className="flex flex-col gap-6">{filteredListings.map(listing => (
            <div key={listing.id} className="group flex flex-col gap-3">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-700 shadow-sm" onClick={() => onListingSelect(listing)}>
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${listing.imageUrl})` }}></div>
                <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm"><span className="material-symbols-outlined text-yellow-500 text-[16px] filled-icon">star</span><span className="text-xs font-bold text-slate-900 dark:text-white">{listing.rating}</span></div>
                <div className="absolute bottom-3 left-3 bg-primary text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow-md">{formatCurrency(listing.price)}<span className="font-normal text-xs opacity-90">/mo</span></div>
              </div>
              <div className="flex flex-col gap-1 relative">
                <button onClick={(e) => { e.stopPropagation(); onToggleFavorite(listing.id); }} className={`absolute top-0 right-0 size-8 rounded-full flex items-center justify-center transition-colors ${favorites.has(listing.id) ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}><span className={`material-symbols-outlined text-[18px] ${favorites.has(listing.id) ? 'filled-icon' : ''}`}>favorite</span></button>
                <h4 className="text-slate-900 dark:text-white text-base font-bold truncate pr-10" onClick={() => onListingSelect(listing)}>{listing.title}</h4>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm" onClick={() => onListingSelect(listing)}><span className="material-symbols-outlined text-[16px]">location_on</span><span>{listing.location}</span></div>
              </div>
            </div>
          ))}</div>
        </div>
      ) : (
        <div className="px-5 py-20 text-center flex flex-col items-center animate-fade-in">
          <div className="size-24 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6"><span className="material-symbols-outlined text-5xl">add_home</span></div>
          <h3 className="text-2xl font-bold dark:text-white mb-2">Host your own space</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-[280px]">Turn your extra room into monthly income.</p>
          <button onClick={onStartHosting} className="w-full h-14 bg-primary text-white font-bold rounded-2xl shadow-lg">List a Space</button>
        </div>
      )}
      {showNotifications && <NotificationModal onClose={() => setShowNotifications(false)} />}
    </div>
  );
};

const ListSpaceScreen: React.FC<{ onBack: () => void; onSubmit: (l: Omit<Listing, 'id' | 'distance' | 'rating' | 'host'>) => void }> = ({ onBack, onSubmit }) => {
  const [formData, setFormData] = useState({ title: '', type: 'Garage', price: '', location: '', description: '', features: [] as string[], imageUrl: '' });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, price: parseInt(formData.price) || 0, size: 'Variable', accessType: 'Keypad', level: 'Ground', features: formData.features, imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1549416878-b9ca35c2d47b?auto=format&fit=crop&q=80&w=800' });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark">
      <header className="flex items-center gap-4 p-5 pt-12 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-background-light dark:bg-background-dark backdrop-blur-md z-20">
        <button onClick={onBack} className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><span className="material-symbols-outlined">close</span></button>
        <h2 className="text-xl font-bold dark:text-white">List your space</h2>
      </header>
      <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-5 pb-24">
        <input type="text" placeholder="Space Title" className="h-14 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white px-5" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
        <input type="number" placeholder="Price / Month" className="h-14 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white px-5" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
        <input type="text" placeholder="Location" className="h-14 rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white px-5" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
        <textarea placeholder="Description" rows={4} className="rounded-2xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white p-5" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        <button type="submit" className="h-14 bg-primary text-white font-bold rounded-2xl mt-4 shadow-lg shadow-primary/20">Publish Listing</button>
      </form>
    </div>
  );
};

const ListingDetailsScreen: React.FC<{ 
  listing: Listing; 
  onBack: () => void; 
  onBook: () => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onAddReview: (listingId: string, review: Omit<Review, 'id' | 'date'>) => void;
  onContactHost: () => void;
}> = ({ listing, onBack, onBook, favorites, onToggleFavorite, onAddReview, onContactHost }) => {
  return (
    <div className="flex flex-col pb-24 relative">
      <div className="relative w-full h-[300px] bg-cover bg-center" style={{ backgroundImage: `url(${listing.imageUrl})` }}>
        <div className="absolute top-0 left-0 w-full p-4 pt-12 flex justify-between bg-gradient-to-b from-black/50 to-transparent">
          <button onClick={onBack} className="size-10 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center"><span className="material-symbols-outlined">arrow_back</span></button>
          <button onClick={() => onToggleFavorite(listing.id)} className={`size-10 rounded-full backdrop-blur text-white flex items-center justify-center ${favorites.has(listing.id) ? 'bg-red-500' : 'bg-white/20'}`}><span className={`material-symbols-outlined ${favorites.has(listing.id) ? 'filled-icon' : ''}`}>favorite</span></button>
        </div>
      </div>
      <div className="px-5 -mt-6 rounded-t-3xl bg-background-light dark:bg-background-dark pt-8 relative z-10 shadow-[-0_-10px_30px_rgba(0,0,0,0.1)]">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">{listing.title}</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-1"><span className="material-symbols-outlined text-sm">location_on</span>{listing.location} • {listing.distance}</p>
        <div className="grid grid-cols-2 gap-3 mb-8">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700"><span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Type</span><p className="font-bold dark:text-white">{listing.type}</p></div>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700"><span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Access</span><p className="font-bold dark:text-white">{listing.accessType}</p></div>
        </div>
        <h3 className="font-bold dark:text-white mb-3">About this space</h3>
        <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">{listing.description}</p>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="size-12 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${listing.host.avatar})` }}></div>
            <div><h4 className="font-bold dark:text-white">{listing.host.name}</h4><p className="text-xs text-slate-500">Host • {listing.host.responseRate} Response</p></div>
          </div>
          <button onClick={onContactHost} className="w-full h-11 border border-primary text-primary font-bold rounded-xl active:bg-primary/10">Contact Host</button>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 w-full p-4 pb-10 bg-white/90 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 z-[40]">
        <div><p className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(listing.price)}</p><p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Per Month</p></div>
        <button onClick={onBook} className="flex-1 h-14 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20">Book Now</button>
      </div>
    </div>
  );
};

const MessagesScreen: React.FC<{ conversations: Conversation[]; onSelect: (id: string) => void }> = ({ conversations, onSelect }) => {
  const [activeTab, setActiveTab] = useState<'seeker' | 'host'>('seeker');
  const filtered = conversations.filter(c => c.role === activeTab);

  return (
    <div className="flex flex-col">
      <header className="p-4 pt-12 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-background-light dark:bg-background-dark z-10">
        <h2 className="text-2xl font-black dark:text-white mb-4">Messages</h2>
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl">
          <button onClick={() => setActiveTab('seeker')} className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all ${activeTab === 'seeker' ? 'bg-white dark:bg-slate-700 text-primary shadow' : 'text-slate-500'}`}>Rentals</button>
          <button onClick={() => setActiveTab('host')} className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all ${activeTab === 'host' ? 'bg-white dark:bg-slate-700 text-primary shadow' : 'text-slate-500'}`}>My Spaces</button>
        </div>
      </header>
      <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.length > 0 ? filtered.map(conv => (
          <div key={conv.id} className="flex items-center gap-4 p-5 active:bg-slate-50 dark:active:bg-slate-800 transition-colors cursor-pointer" onClick={() => onSelect(conv.id)}>
            <div className="size-14 rounded-full bg-cover bg-center shrink-0 shadow-sm border border-slate-100 dark:border-slate-800" style={{ backgroundImage: `url(${conv.participantAvatar})` }}></div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-bold dark:text-white text-base">{conv.participantName}</h4>
                <span className="text-[10px] text-slate-400">{conv.lastTimestamp}</span>
              </div>
              <p className="text-sm font-bold text-slate-400 truncate mb-1">{conv.listingTitle}</p>
              <p className={`text-xs truncate ${conv.unread ? 'font-black text-slate-900 dark:text-slate-100' : 'text-slate-500'}`}>{conv.lastMessage}</p>
            </div>
            {conv.unread && <div className="size-3 bg-primary rounded-full ring-4 ring-primary/20"></div>}
          </div>
        )) : (
          <div className="py-24 text-center flex flex-col items-center opacity-30"><span className="material-symbols-outlined text-6xl mb-4">forum</span><p className="font-bold">No active conversations</p></div>
        )}
      </div>
    </div>
  );
};

const ChatScreen: React.FC<{ conversation: Conversation; onBack: () => void; onSendMessage: (txt: string) => void; isTyping: boolean }> = ({ conversation, onBack, onSendMessage, isTyping }) => {
  const [text, setText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [conversation.messages, isTyping]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText('');
  };

  return (
    <div className="fixed inset-0 z-[110] bg-background-light dark:bg-background-dark flex flex-col max-w-md mx-auto">
      <header className="flex items-center gap-4 p-4 pt-12 border-b border-slate-100 dark:border-slate-800 bg-background-light dark:bg-background-dark">
        <button onClick={onBack} className="size-10 rounded-full flex items-center justify-center"><span className="material-symbols-outlined">arrow_back</span></button>
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-cover bg-center shadow-sm" style={{ backgroundImage: `url(${conversation.participantAvatar})` }}></div>
          <div><h4 className="font-bold text-sm dark:text-white leading-tight">{conversation.participantName}</h4><p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">{isTyping ? 'Typing...' : 'Online'}</p></div>
        </div>
      </header>
      <div ref={scrollRef} className="flex-1 p-5 overflow-y-auto flex flex-col gap-4 scroll-smooth">
        <div className="bg-primary/5 dark:bg-primary/10 p-3 rounded-2xl border border-primary/10 text-center mb-4"><p className="text-[10px] font-bold text-primary uppercase tracking-widest">Inquiry about {conversation.listingTitle}</p></div>
        {conversation.messages.map(m => (
          <div key={m.id} className={`flex ${m.senderId === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${m.senderId === 'me' ? 'bg-primary text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'}`}>
              {m.text}<p className={`text-[10px] mt-1.5 opacity-60 ${m.senderId === 'me' ? 'text-right' : 'text-left'}`}>{m.timestamp}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start"><div className="bg-white dark:bg-slate-800 p-3 px-5 rounded-2xl rounded-tl-none shadow-sm flex gap-1"><div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div><div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div></div></div>
        )}
      </div>
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 pb-12">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-2xl">
          <input type="text" placeholder="Send message..." className="flex-1 bg-transparent border-none focus:ring-0 text-sm dark:text-white px-3" value={text} onChange={e => setText(e.target.value)} />
          <button type="submit" disabled={!text.trim() || isTyping} className="size-11 bg-primary text-white rounded-full flex items-center justify-center shadow-md shadow-primary/30 active:scale-90 transition-all disabled:opacity-50"><span className="material-symbols-outlined">send</span></button>
        </form>
      </div>
    </div>
  );
};

// Fixed: Defined the missing ActivityScreen component.
const ActivityScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const bookings = MOCK_BOOKINGS.filter(b => b.status === (activeTab === 'active' ? 'active' : 'past'));

  return (
    <div className="flex flex-col">
      <header className="p-4 pt-12 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-background-light dark:bg-background-dark z-10">
        <h2 className="text-2xl font-black dark:text-white mb-4">My Storage</h2>
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl">
          <button onClick={() => setActiveTab('active')} className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all ${activeTab === 'active' ? 'bg-white dark:bg-slate-700 text-primary shadow' : 'text-slate-500'}`}>Active</button>
          <button onClick={() => setActiveTab('past')} className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all ${activeTab === 'past' ? 'bg-white dark:bg-slate-700 text-primary shadow' : 'text-slate-500'}`}>Past</button>
        </div>
      </header>
      <div className="flex flex-col gap-4 p-5">
        {bookings.length > 0 ? bookings.map(booking => (
          <div key={booking.id} className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm">
            <div className="flex p-4 gap-4">
              <div className="size-20 rounded-xl bg-cover bg-center shrink-0" style={{ backgroundImage: `url(${booking.listingImageUrl})` }}></div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold dark:text-white truncate">{booking.listingTitle}</h4>
                <p className="text-xs text-slate-500 mb-2">{booking.startDate} to {booking.endDate}</p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Paid</p>
                    <p className="font-black text-primary">{formatCurrency(booking.totalPrice)}</p>
                  </div>
                  <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-[10px] font-bold rounded-full uppercase tracking-widest">{booking.status}</div>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/50 p-3 flex justify-between px-5 border-t border-slate-100 dark:border-slate-800">
               <button className="text-xs font-bold text-primary flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">receipt_long</span> Receipt</button>
               <button className="text-xs font-bold text-primary flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">help</span> Support</button>
            </div>
          </div>
        )) : (
          <div className="py-24 text-center flex flex-col items-center opacity-30"><span className="material-symbols-outlined text-6xl mb-4">inventory_2</span><p className="font-bold">No {activeTab} storage units</p></div>
        )}
      </div>
    </div>
  );
};

const ProfileScreen: React.FC<{ isDarkMode: boolean; onToggleDarkMode: () => void; onLogout: () => void; userName: string; email: string }> = ({ isDarkMode, onToggleDarkMode, onLogout, userName, email }) => (
  <div className="p-6 pt-12 flex flex-col animate-fade-in">
    <div className="flex flex-col items-center mb-10">
      <div className="size-24 rounded-full border-4 border-white dark:border-slate-800 shadow-2xl mb-4 overflow-hidden"><img src="https://picsum.photos/id/64/200/200" className="w-full h-full object-cover" /></div>
      <h2 className="text-2xl font-black dark:text-white">{userName}</h2><p className="text-slate-500 font-medium">{email}</p>
    </div>
    <div className="flex flex-col gap-3">
      <button onClick={() => alert("Personal Info")} className="flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"><span className="material-symbols-outlined text-primary">person</span><span className="flex-1 text-left font-bold dark:text-white">Profile Settings</span><span className="material-symbols-outlined text-slate-300">chevron_right</span></button>
      <button onClick={onToggleDarkMode} className="flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"><span className="material-symbols-outlined text-primary">{isDarkMode ? 'light_mode' : 'dark_mode'}</span><span className="flex-1 text-left font-bold dark:text-white">{isDarkMode ? 'Light' : 'Dark'} Mode</span><div className={`w-12 h-7 rounded-full relative transition-all ${isDarkMode ? 'bg-primary' : 'bg-slate-200'}`}><div className={`size-5 bg-white rounded-full absolute top-1 transition-all ${isDarkMode ? 'left-6' : 'left-1'}`}></div></div></button>
      <button onClick={onLogout} className="mt-10 flex items-center justify-center gap-2 p-5 bg-red-50 dark:bg-red-900/10 text-red-500 rounded-2xl font-black active:scale-95 transition-all"><span className="material-symbols-outlined">logout</span>Logout</button>
    </div>
  </div>
);

const App: React.FC = () => {
  const [screen, setScreen] = useState<'welcome' | 'auth' | 'home' | 'details' | 'activity' | 'messages' | 'profile' | 'listSpace' | 'chat'>('welcome');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [isTyping, setIsTyping] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    const savedSession = localStorage.getItem('ss_session');
    if (savedSession) {
      const users = JSON.parse(localStorage.getItem('ss_users') || '[]');
      const user = users.find((u: any) => u.email === savedSession);
      if (user) { setCurrentUser(user); setScreen('home'); }
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); } 
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(p => !p);
  const handleAuthSuccess = (email: string) => {
    const users = JSON.parse(localStorage.getItem('ss_users') || '[]');
    const user = users.find((u: any) => u.email === email);
    setCurrentUser(user);
    localStorage.setItem('ss_session', email);
    setScreen('home');
    setActiveTab('home');
  };
  const handleLogout = () => { localStorage.removeItem('ss_session'); setCurrentUser(null); setScreen('welcome'); };

  const handleContactHost = () => {
    if (!activeListing) return;
    const existing = conversations.find(c => c.participantName === activeListing.host.name && c.role === 'seeker');
    if (existing) { setActiveConversationId(existing.id); } 
    else {
      const newId = Math.random().toString(36).substr(2, 9);
      const newConv: Conversation = {
        id: newId,
        role: 'seeker',
        participantName: activeListing.host.name,
        participantAvatar: activeListing.host.avatar,
        listingTitle: activeListing.title,
        lastMessage: 'Interested in your space',
        lastTimestamp: 'Just now',
        unread: false,
        messages: [{ id: 'm-init', senderId: 'them', text: `Hi! I'm the owner of ${activeListing.title}. Do you have any questions?`, timestamp: 'Just now' }]
      };
      setConversations([newConv, ...conversations]);
      setActiveConversationId(newId);
    }
    setScreen('chat');
  };

  const handleSendMessage = async (text: string) => {
    if (!activeConversationId) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    setConversations(prev => prev.map(c => c.id === activeConversationId ? {
      ...c, lastMessage: text, lastTimestamp: 'Just now', unread: false, messages: [...c.messages, { id: Date.now().toString(), senderId: 'me', text, timestamp: now }]
    } : c));

    setIsTyping(true);
    const conv = conversations.find(c => c.id === activeConversationId);
    const history = conv?.messages.map(m => `${m.senderId === 'me' ? 'Me' : 'Them'}: ${m.text}`).join('\n') || "";
    
    // Simulating the other party using Gemini
    const reply = await getChatResponse(
      conv?.role || 'seeker',
      conv?.participantName || "Partner",
      conv?.listingTitle || "Space",
      text,
      history
    );

    setTimeout(() => {
      setConversations(prev => prev.map(c => c.id === activeConversationId ? {
        ...c, lastMessage: reply, lastTimestamp: 'Just now', messages: [...c.messages, { id: (Date.now()+1).toString(), senderId: 'them', text: reply, timestamp: now }]
      } : c));
      setIsTyping(false);
    }, 1200);
  };

  const handleNewListing = (data: any) => {
    const newListing: Listing = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      distance: 'Local',
      rating: 'New',
      reviewsCount: 0,
      reviews: [],
      host: { name: currentUser?.name || 'Me', avatar: 'https://picsum.photos/id/64/100/100', joinedDate: '2024', responseRate: '100%', verified: true }
    };
    setListings([newListing, ...listings]);
    setScreen('home');
    setActiveTab('home');
    // Also create a fake "Host perspective" message to demonstrate both roles
    const newId = Math.random().toString(36).substr(2, 9);
    setConversations([{
      id: newId,
      role: 'host',
      participantName: 'James Carter',
      participantAvatar: 'https://picsum.photos/id/11/100/100',
      listingTitle: newListing.title,
      lastMessage: 'Is this still available?',
      lastTimestamp: 'Just now',
      unread: true,
      messages: [{ id: 'mi', senderId: 'them', text: `Hi! I saw your new listing ${newListing.title}. Is it available starting next week?`, timestamp: 'Just now' }]
    }, ...conversations]);
  };

  const currentConversation = conversations.find(c => c.id === activeConversationId);

  const renderScreen = () => {
    switch (screen) {
      case 'welcome': return <WelcomeScreen onGetStarted={() => setScreen('auth')} />;
      case 'auth': return <AuthScreen onAuthSuccess={handleAuthSuccess} onBack={() => setScreen('welcome')} />;
      case 'home': return <HomeScreen listings={listings} onListingSelect={l => { setActiveListing(l); setScreen('details'); }} isDarkMode={isDarkMode} onToggleDarkMode={toggleDarkMode} favorites={favorites} onToggleFavorite={id => setFavorites(p => { const n = new Set(p); if(n.has(id)) n.delete(id); else n.add(id); return n; })} onStartHosting={() => { setScreen('listSpace'); setActiveTab('list'); }} userName={currentUser?.name?.split(' ')[0] || 'Guest'} />;
      case 'details': return activeListing ? <ListingDetailsScreen listing={activeListing} onBack={() => setScreen('home')} favorites={favorites} onToggleFavorite={id => setFavorites(p => { const n = new Set(p); if(n.has(id)) n.delete(id); else n.add(id); return n; })} onAddReview={() => {}} onContactHost={handleContactHost} onBook={() => { setScreen('activity'); setActiveTab('storage'); }} /> : null;
      case 'activity': return <ActivityScreen />;
      case 'messages': return <MessagesScreen conversations={conversations} onSelect={id => { setActiveConversationId(id); setScreen('chat'); }} />;
      case 'chat': return currentConversation ? <ChatScreen conversation={currentConversation} onBack={() => { setScreen('messages'); setActiveTab('messages'); }} onSendMessage={handleSendMessage} isTyping={isTyping} /> : null;
      case 'profile': return <ProfileScreen isDarkMode={isDarkMode} onToggleDarkMode={toggleDarkMode} onLogout={handleLogout} userName={currentUser?.name || 'Alex Johnson'} email={currentUser?.email || 'alex.j@example.com'} />;
      case 'listSpace': return <ListSpaceScreen onBack={() => { setScreen('home'); setActiveTab('home'); }} onSubmit={handleNewListing} />;
      default: return <WelcomeScreen onGetStarted={() => setScreen('auth')} />;
    }
  };

  return (
    <ScreenWrapper showBottomNav={screen !== 'welcome' && screen !== 'auth' && screen !== 'details' && screen !== 'listSpace' && screen !== 'chat'} activeTab={activeTab} onTabChange={t => { setActiveConversationId(null); setActiveTab(t); if(t === 'home') setScreen('home'); if(t === 'storage') setScreen('activity'); if(t === 'messages') setScreen('messages'); if(t === 'profile') setScreen('profile'); if(t === 'list') { setScreen('listSpace'); setActiveTab('list'); } }}>
      {renderScreen()}
    </ScreenWrapper>
  );
};

export default App;

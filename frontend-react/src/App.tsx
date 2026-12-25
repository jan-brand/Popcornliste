import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { LoginScreen } from './components/LoginScreen';
import { WatchlistView } from './components/WatchlistView';
import { AddView } from './components/AddView';
import { RandomPicker } from './components/RandomPicker';
import { SettingsView } from './components/SettingsView';
import { SuggestionsInbox } from './components/SuggestionsInbox';
import { ThemeToggle } from './components/ThemeToggle';
import { api } from './api';
import './App.css';

type Tab = 'watchlist' | 'add' | 'random' | 'suggestions' | 'settings';

const NAV_ITEMS: { tab: Tab; label: string; shortLabel: string; icon: string }[] = [
  { tab: 'watchlist', label: 'Popcornliste', shortLabel: 'Liste', icon: '☷' },
  { tab: 'add', label: 'Hinzufügen', shortLabel: 'Neu', icon: '+' },
  { tab: 'random', label: 'Was soll ich schauen?', shortLabel: 'Zufall', icon: '⚄' },
  { tab: 'suggestions', label: 'Vorschläge', shortLabel: 'Tipps', icon: '✉' },
  { tab: 'settings', label: 'Einstellungen', shortLabel: 'Einst.', icon: '⚙' },
];

function AppShell() {
  const { username, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('watchlist');
  const [suggestionCount, setSuggestionCount] = useState(0);

  useEffect(() => {
    api.listSuggestions().then((rows) => setSuggestionCount(rows.length)).catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <header>
        <div className="brand">
          Popcornliste
          <span className="mobile-user">{username}</span>
        </div>
        <nav className="main-nav" aria-label="Hauptnavigation">
          {NAV_ITEMS.map((item) => {
            const count = item.tab === 'suggestions' && suggestionCount > 0 ? suggestionCount : null;
            return (
              <button
                key={item.tab}
                type="button"
                className={tab === item.tab ? 'active' : ''}
                aria-current={tab === item.tab ? 'page' : undefined}
                aria-label={item.label + (count ? ` (${count})` : '')}
                onClick={() => {
                  if (tab !== item.tab) {
                    setTab(item.tab);
                    window.scrollTo(0, 0);
                  }
                }}
              >
                <span className="nav-desktop-label">{item.label}{count ? ` (${count})` : ''}</span>
                <span className="nav-mobile-icon" aria-hidden="true">
                  {item.icon}
                  {count && <span className="nav-count">{count > 99 ? '99+' : count}</span>}
                </span>
                <span className="nav-mobile-label" aria-hidden="true">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
        <div className="who">
          <span className="desktop-user">{username}</span>
          <ThemeToggle />
          <button type="button" onClick={() => void logout()}>Abmelden</button>
        </div>
      </header>

      <main>
        {tab === 'watchlist' && <WatchlistView />}
        {tab === 'add' && <AddView />}
        {tab === 'random' && <RandomPicker />}
        {tab === 'suggestions' && <SuggestionsInbox onCountChange={setSuggestionCount} />}
        {tab === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}

function Shell() {
  const { username, loading } = useAuth();
  if (loading) return null;
  return username ? <AppShell /> : <LoginScreen />;
}

function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}

export default App;

import React, { useState } from 'react';
import { languages, translations } from './constants';
import { WelcomeScreen, GoalsScreen, PersonalityScreen, SubscriptionScreen } from './components/Onboarding';
import { DashboardScreen } from './components/Dashboard';
import { LanguageMenu, SettingsMenu } from './components/Modals';
import { ConversationScreen, AwkwardSituationScreen, ReplySuggestionsScreen } from './components/MainFeatures';

export default function App() {
  // --- STATE ---
  const [screen, setScreen] = useState('welcome');
  const [goals, setGoals] = useState<string[]>([]);
  const [personality, setPersonality] = useState<string | null>(null);
  const [langCode, setLangCode] = useState('pl');
  
  // Modals
  const [showLang, setShowLang] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // --- HELPERS ---
  const t = translations[langCode] || translations['pl'];
  const currentFlag = languages.find(l => l.code === langCode)?.flag || '🇵🇱';

  const toggleGoal = (id: string) => {
    setGoals(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-900 shadow-2xl overflow-hidden relative">
      {/* Onboarding Screens */}
      {screen === 'welcome' && <WelcomeScreen t={t} onNavigate={setScreen} />}
      {screen === 'goals' && (
        <GoalsScreen 
          t={t} 
          onNavigate={setScreen} 
          selectedGoals={goals} 
          toggleGoal={toggleGoal} 
        />
      )}
      {screen === 'personality' && (
        <PersonalityScreen 
          t={t} 
          onNavigate={setScreen} 
          selectedPersonality={personality} 
          setPersonality={setPersonality} 
        />
      )}
      {screen === 'subscription' && <SubscriptionScreen t={t} onNavigate={setScreen} />}
      
      {/* Dashboard */}
      {screen === 'dashboard' && (
        <DashboardScreen 
          t={t} 
          onNavigate={setScreen} 
          flag={currentFlag}
          onOpenLang={() => setShowLang(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}
      
      {/* Feature Screens */}
      {screen === 'conversation' && <ConversationScreen t={t} onNavigate={setScreen} />}
      {screen === 'awkward' && <AwkwardSituationScreen t={t} onNavigate={setScreen} />}
      {screen === 'replySuggestions' && <ReplySuggestionsScreen t={t} onNavigate={setScreen} />}

      {/* Modals */}
      <LanguageMenu 
        visible={showLang} 
        onClose={() => setShowLang(false)} 
        languages={languages} 
        currentLang={langCode} 
        setLang={setLangCode} 
        t={t} 
      />
      
      <SettingsMenu 
        visible={showSettings} 
        onClose={() => setShowSettings(false)} 
        t={t} 
      />
    </div>
  );
}

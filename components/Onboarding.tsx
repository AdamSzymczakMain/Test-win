import React from 'react';
import { ChevronRight, Sparkles, Crown, ArrowLeft, Check } from 'lucide-react';
import { Translation } from '../types';

interface ScreenProps {
    t: Translation;
    onNavigate: (screen: string) => void;
}

export const WelcomeScreen: React.FC<ScreenProps> = ({ t, onNavigate }) => (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="mb-8 p-4 bg-yellow-500/10 rounded-full">
            <Crown color="#fbbf24" size={80} strokeWidth={1.5} />
        </div>
        <h1 className="text-4xl font-light text-white mb-2">{t.welcome_h1}</h1>
        <div className="h-px w-24 bg-yellow-400/50 mb-6 mx-auto"></div>
        <p className="text-lg text-slate-300 font-light">{t.welcome_sub1}</p>
        <p className="text-base text-slate-400 font-light mb-12">{t.welcome_sub2}</p>

        <div className="flex flex-col gap-4 mb-12 w-full max-w-xs">
            {[t.feat_1, t.feat_2, t.feat_3].map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-white/5">
                    <Sparkles size={18} className="text-yellow-400 shrink-0" />
                    <span className="text-slate-200 text-sm">{item}</span>
                </div>
            ))}
        </div>

        <button 
            onClick={() => onNavigate('goals')}
            className="w-full max-w-xs bg-amber-600 hover:bg-amber-500 text-slate-900 font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-900/20"
        >
            {t.welcome_btn}
            <ChevronRight size={20} />
        </button>
        <p className="text-slate-600 text-xs mt-8">{t.welcome_footer}</p>
    </div>
);

interface GoalsProps extends ScreenProps {
    selectedGoals: string[];
    toggleGoal: (id: string) => void;
}

export const GoalsScreen: React.FC<GoalsProps> = ({ t, onNavigate, selectedGoals, toggleGoal }) => {
    const goals = [
        { id: 'reply', title: t.goal_1_t, desc: t.goal_1_d, emoji: '💬' },
        { id: 'starting', title: t.goal_2_t, desc: t.goal_2_d, emoji: '📝' },
        { id: 'emotions', title: t.goal_3_t, desc: t.goal_3_d, emoji: '😔' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 p-6 pt-8">
            <button onClick={() => onNavigate('welcome')} className="mb-6 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft size={28} />
            </button>
            
            <div className="flex flex-col items-center mb-10">
                <div className="w-16 h-16 bg-purple-700 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg shadow-purple-900/50">🎩</div>
                <h1 className="text-3xl font-light text-white text-center">{t.goals_title}</h1>
            </div>

            <div className="flex flex-col gap-4 mb-8">
                {goals.map(goal => {
                    const isSelected = selectedGoals.includes(goal.id);
                    return (
                        <button 
                            key={goal.id} 
                            onClick={() => toggleGoal(goal.id)}
                            className={`flex items-center gap-4 p-5 rounded-2xl text-left transition-all border ${
                                isSelected 
                                ? 'bg-slate-700/90 border-green-500 shadow-lg shadow-green-900/10' 
                                : 'bg-slate-800/70 border-white/5 hover:bg-slate-800'
                            }`}
                        >
                            <span className="text-3xl">{goal.emoji}</span>
                            <div className="flex-1">
                                <h3 className="text-white text-lg font-medium">{goal.title}</h3>
                                <p className="text-slate-400 text-sm">{goal.desc}</p>
                            </div>
                            {isSelected && (
                                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                                    <Check size={14} className="text-white" />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <button 
                onClick={() => selectedGoals.length > 0 && onNavigate('personality')}
                disabled={selectedGoals.length === 0}
                className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
                    selectedGoals.length > 0 
                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
            >
                {t.goals_btn} 🙌
            </button>
        </div>
    );
};

interface PersonalityProps extends ScreenProps {
    selectedPersonality: string | null;
    setPersonality: (id: string) => void;
}

export const PersonalityScreen: React.FC<PersonalityProps> = ({ t, onNavigate, selectedPersonality, setPersonality }) => {
    const personalities = [
        { id: 'assertive', label: t.pers_1, icon: '💪' },
        { id: 'confident', label: t.pers_2, icon: '😎' },
        { id: 'playful', label: t.pers_3, icon: '😜' },
        { id: 'empathetic', label: t.pers_4, icon: '😔' },
        { id: 'flirtatious', label: t.pers_5, icon: '💦' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 p-6 pt-8">
            <button onClick={() => onNavigate('goals')} className="mb-6 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft size={28} />
            </button>

            <div className="flex flex-col items-center mb-10">
                <div className="w-16 h-16 bg-purple-700 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg shadow-purple-900/50">🎩</div>
                <h1 className="text-3xl font-light text-white text-center">{t.pers_title}</h1>
            </div>

            <div className="flex flex-col gap-3 mb-8">
                {personalities.map(p => (
                    <button 
                        key={p.id} 
                        onClick={() => setPersonality(p.id)}
                        className={`flex items-center gap-4 p-5 rounded-2xl text-left transition-all border ${
                            selectedPersonality === p.id
                            ? 'bg-slate-700/90 border-green-500 shadow-lg shadow-green-900/10' 
                            : 'bg-slate-800/70 border-white/5 hover:bg-slate-800'
                        }`}
                    >
                        <span className="text-2xl">{p.icon}</span>
                        <span className="text-white text-lg font-medium flex-1">{p.label}</span>
                        {selectedPersonality === p.id && (
                            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                                <Check size={14} className="text-white" />
                            </div>
                        )}
                    </button>
                ))}
            </div>

            <button 
                onClick={() => selectedPersonality && onNavigate('subscription')}
                disabled={!selectedPersonality}
                className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
                    selectedPersonality
                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
            >
                {t.pers_btn}
            </button>
        </div>
    );
};

export const SubscriptionScreen: React.FC<ScreenProps> = ({ t, onNavigate }) => (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 p-6 pt-8 flex flex-col items-center">
        <div className="w-full flex justify-start mb-4">
             <button onClick={() => onNavigate('personality')} className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft size={28} />
            </button>
        </div>

        <h1 className="text-3xl font-light text-white text-center mb-2">{t.sub_title}</h1>
        <p className="text-slate-400 font-light text-center mb-8">{t.sub_desc}</p>

        <div className="w-full bg-purple-900/40 border border-white/5 rounded-3xl p-6 flex flex-col items-center shadow-2xl">
            {/* Chat simulation */}
            <div className="w-full flex flex-col gap-4 mb-8">
                <div className="bg-blue-500/20 text-blue-100 p-4 rounded-2xl rounded-bl-sm self-start max-w-[85%] text-sm">
                    {t.sub_chat1}
                </div>
                <div className="flex items-end gap-3 self-end max-w-[90%]">
                    <div className="bg-slate-800/90 text-slate-100 p-4 rounded-2xl rounded-br-sm text-sm shadow-md">
                        {t.sub_chat2}
                    </div>
                    <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-xs">👤</span>
                    </div>
                </div>
            </div>

            <button 
                onClick={() => onNavigate('dashboard')}
                className="w-full bg-pink-600 hover:bg-pink-500 text-white font-bold py-4 rounded-xl text-lg shadow-lg shadow-pink-900/30 transition-all transform hover:scale-[1.02]"
            >
                {t.sub_btn} 🙌
            </button>
            <p className="text-slate-500 text-xs text-center mt-4">{t.sub_price}</p>
        </div>

        <div className="flex gap-6 mt-8 text-sm text-slate-500 font-medium">
            <button className="hover:text-slate-300 transition-colors">Email</button>
            <button className="hover:text-slate-300 transition-colors">{t.sub_restore}</button>
            <button className="hover:text-slate-300 transition-colors">{t.terms}</button>
        </div>
    </div>
);

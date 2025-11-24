import React from 'react';
import { Settings, MessageCircle, Heart, Brain, Star } from 'lucide-react';
import { Translation } from '../types';

interface DashboardProps {
    t: Translation;
    onNavigate: (screen: string) => void;
    flag: string;
    onOpenLang: () => void;
    onOpenSettings: () => void;
}

export const DashboardScreen: React.FC<DashboardProps> = ({ t, onNavigate, flag, onOpenLang, onOpenSettings }) => {
    const cards = [
        {
            id: 'conversation',
            title: t.dash_start,
            desc: t.dash_start_desc,
            icon: MessageCircle,
            color: 'text-blue-400',
            bg: 'bg-blue-500/20',
            stats: '4.6M',
        },
        {
            id: 'awkward',
            title: t.dash_awk,
            desc: t.dash_awk_desc,
            icon: Heart,
            color: 'text-rose-400',
            bg: 'bg-rose-500/20',
            stats: '2.9M',
        },
        {
            id: 'replySuggestions',
            title: t.dash_reply,
            desc: t.dash_reply_desc,
            icon: Brain,
            color: 'text-purple-400',
            bg: 'bg-purple-500/20',
            stats: '6.3M',
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-950 to-slate-900 pb-12">
            {/* Header */}
            <div className="flex justify-between items-center p-6 pt-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-700 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-purple-900/50">🎩</div>
                    <span className="text-xl font-light text-white">{t.welcome_h1}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={onOpenLang} className="text-2xl hover:scale-110 transition-transform">{flag}</button>
                    <button onClick={onOpenSettings} className="text-white hover:text-purple-300 transition-colors">
                        <Settings size={24} />
                    </button>
                </div>
            </div>

            {/* Cards */}
            <div className="px-6 flex flex-col gap-4 mt-2">
                {cards.map((card) => (
                    <button
                        key={card.id}
                        onClick={() => onNavigate(card.id)}
                        className="bg-slate-800/70 border border-white/5 p-5 rounded-2xl flex items-start gap-4 text-left hover:bg-slate-800 hover:border-white/10 transition-all shadow-lg"
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${card.bg}`}>
                            <card.icon className={card.color} size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-white text-lg font-medium mb-1">{card.title}</h3>
                            <p className="text-slate-400 text-xs mb-3 font-light leading-relaxed">{card.desc}</p>
                            <div className="flex items-center gap-1.5">
                                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                <span className="text-yellow-400 text-xs">{card.stats} {t.hints}</span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

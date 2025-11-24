import React from 'react';
import { X, Mail, MessageSquare, Star, Check } from 'lucide-react';
import { Language, Translation } from '../types';

interface LanguageMenuProps {
    visible: boolean;
    onClose: () => void;
    languages: Language[];
    currentLang: string;
    setLang: (code: string) => void;
    t: Translation;
}

export const LanguageMenu: React.FC<LanguageMenuProps> = ({ visible, onClose, languages, currentLang, setLang, t }) => {
    if (!visible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-md bg-slate-800 rounded-t-3xl border-t border-slate-700 p-6 pb-12 animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-white">{t.language}</h2>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
                <div className="flex flex-col gap-2">
                    {languages.map(lang => (
                        <button 
                            key={lang.code} 
                            onClick={() => { setLang(lang.code); onClose(); }}
                            className="flex items-center gap-4 py-4 border-b border-slate-700 hover:bg-slate-700/50 transition-colors px-2 rounded-lg"
                        >
                            <span className="text-3xl">{lang.flag}</span>
                            <span className="text-white text-lg flex-1 text-left">{lang.name}</span>
                            {currentLang === lang.code && <Check size={20} className="text-purple-500" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

interface SettingsMenuProps {
    visible: boolean;
    onClose: () => void;
    t: Translation;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({ visible, onClose, t }) => {
    if (!visible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-md bg-slate-800 rounded-t-3xl border-t border-slate-700 p-6 pb-12 animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-white">{t.settings}</h2>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
                <div className="flex flex-col gap-1">
                    <button className="flex items-center gap-4 py-4 px-2 hover:bg-slate-700/50 rounded-lg border-b border-slate-700">
                        <MessageSquare className="text-slate-400" size={24} />
                        <span className="text-white text-lg">{t.joindiscord}</span>
                    </button>
                    <button className="flex items-center gap-4 py-4 px-2 hover:bg-slate-700/50 rounded-lg border-b border-slate-700">
                        <Mail className="text-slate-400" size={24} />
                        <span className="text-white text-lg">{t.contactus}</span>
                    </button>
                    <button className="flex items-center gap-4 py-4 px-2 hover:bg-slate-700/50 rounded-lg border-b border-slate-700">
                        <Star className="text-slate-400" size={24} />
                        <span className="text-white text-lg">{t.rateus}</span>
                    </button>
                </div>
                <div className="flex justify-between mt-8 px-2 text-slate-500 text-sm">
                    <button className="hover:text-slate-300 transition-colors">{t.terms}</button>
                    <span>{t.version}</span>
                    <button className="hover:text-slate-300 transition-colors">{t.privacy}</button>
                </div>
            </div>
        </div>
    );
};

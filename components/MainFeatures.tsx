import React, { useState, useRef } from 'react';
import { ArrowLeft, Copy, RefreshCw, Heart, AlertCircle, Camera, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Translation, AwkwardAdvice, ReplySuggestion } from '../types';
import { generateConversation, generateAdvice, generateReplies } from '../services/geminiService';

interface FeatureProps {
    t: Translation;
    onNavigate: (screen: string) => void;
}

// Helper to convert file to base64 for Gemini
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = reader.result as string;
            // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
            const base64Data = base64String.split(',')[1];
            resolve(base64Data);
        };
        reader.onerror = error => reject(error);
    });
};

// --- Conversation Screen ---
export const ConversationScreen: React.FC<FeatureProps> = ({ t, onNavigate }) => {
    const [text, setText] = useState('');
    const [tonality, setTonality] = useState('casual');
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGenerate = async () => {
        if (!text.trim() && !image) return;
        setLoading(true);
        setError(null);
        try {
            let base64Image = null;
            if (image) {
                base64Image = await fileToBase64(image);
            }
            const generatedText = await generateConversation(text, base64Image, tonality);
            setResult(generatedText);
        } catch (err) {
            setError(t.conv_error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 pb-8">
            <div className="p-6 pt-8 flex items-center justify-between">
                <button onClick={() => onNavigate('dashboard')} className="text-white"><ArrowLeft size={24} /></button>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-700 rounded-lg flex items-center justify-center text-sm">🎩</div>
                    <span className="text-white text-lg">{t.welcome_h1} 😌</span>
                </div>
                <div className="flex gap-2 text-xl"><span>🪄</span><span className="text-white">∞</span></div>
            </div>

            <div className="px-6 flex flex-col gap-4">
                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}

                {/* Image Preview */}
                {imagePreview && (
                    <div className="relative rounded-2xl overflow-hidden border border-purple-500/30">
                        <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                        <button 
                            onClick={() => { setImage(null); setImagePreview(null); }}
                            className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500"
                        >
                            <div className="w-4 h-4 flex items-center justify-center font-bold">×</div>
                        </button>
                    </div>
                )}

                <textarea 
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={image ? t.conv_context_placeholder : t.conv_placeholder}
                    className="w-full bg-slate-800/50 text-slate-200 p-5 rounded-2xl border border-white/10 h-32 focus:outline-none focus:border-purple-500 transition-colors resize-none placeholder:text-slate-600"
                />
                
                <div className="flex flex-col gap-2">
                    <span className="text-white text-base">{t.conv_tonalities}</span>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                         {[
                            { id: 'casual', label: t.ton_casual },
                            { id: 'apologetic', label: t.ton_apol },
                            { id: 'encouraging', label: t.ton_enc },
                         ].map(tone => (
                            <button 
                                key={tone.id}
                                onClick={() => setTonality(tone.id)}
                                className={`px-5 py-2 rounded-full whitespace-nowrap text-sm transition-colors ${
                                    tonality === tone.id ? 'bg-pink-600 text-white' : 'bg-slate-800/80 text-slate-300'
                                }`}
                            >
                                {tone.label}
                            </button>
                         ))}
                    </div>
                </div>

                {!image && (
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-yellow-500/50 bg-slate-900/50 rounded-2xl p-4 flex flex-col items-center gap-2 hover:bg-slate-800/50 transition-colors"
                    >
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSelect} />
                        <span className="text-3xl">📸</span>
                        <span className="text-yellow-500 font-semibold">{t.conv_attach}</span>
                    </button>
                )}

                {result && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mt-2 animate-in fade-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-green-400 font-medium text-sm">✨ generated</span>
                            <button onClick={() => navigator.clipboard.writeText(result)} className="text-green-400 hover:text-green-300"><Copy size={16}/></button>
                        </div>
                        <p className="text-slate-200 leading-relaxed text-sm whitespace-pre-wrap">{result}</p>
                    </div>
                )}

                <button 
                    onClick={handleGenerate}
                    disabled={(!text && !image) || loading}
                    className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-900/20"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <span>{t.conv_gen} 🪄✨</span>}
                </button>
            </div>
        </div>
    );
};

// --- Awkward Situation Screen ---
export const AwkwardSituationScreen: React.FC<FeatureProps> = ({ t, onNavigate }) => {
    const [situation, setSituation] = useState('');
    const [context, setContext] = useState('');
    const [category, setCategory] = useState<string | null>(null);
    const [urgency, setUrgency] = useState('medium');
    const [loading, setLoading] = useState(false);
    const [advice, setAdvice] = useState<AwkwardAdvice | null>(null);
    const [error, setError] = useState<string | null>(null);

    const categories = [
        { id: 'social', emoji: '👥', label: t.awk_cat_social },
        { id: 'romantic', emoji: '💕', label: t.awk_cat_romantic },
        { id: 'work', emoji: '💼', label: t.awk_cat_work },
        { id: 'family', emoji: '👨‍👩‍👧', label: t.awk_cat_family },
        { id: 'conflict', emoji: '⚡', label: t.awk_cat_conflict },
    ];

    const urgencyLevels = [
        { id: 'low', emoji: '🟢', label: t.awk_urgency_low },
        { id: 'medium', emoji: '🟡', label: t.awk_urgency_medium },
        { id: 'high', emoji: '🔴', label: t.awk_urgency_high },
    ];

    const handleGenerate = async () => {
        if (!situation || !category) return;
        setLoading(true);
        setError(null);
        try {
            const result = await generateAdvice(situation, context, category, urgency);
            setAdvice(result);
        } catch (err) {
            setError(t.awk_error);
        } finally {
            setLoading(false);
        }
    };

    if (advice) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 pb-8 p-6 pt-8">
                 <div className="flex justify-between items-center mb-6">
                    <button onClick={() => setAdvice(null)} className="text-white"><ArrowLeft size={24} /></button>
                    <span className="text-white font-medium text-lg">{t.awk_your_advice}</span>
                    <button onClick={() => navigator.clipboard.writeText(JSON.stringify(advice, null, 2))} className="text-slate-400"><Copy size={20} /></button>
                </div>
                
                <div className="flex flex-col gap-4">
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-2">
                                <span className="text-xl">{categories.find(c => c.id === advice.category)?.emoji}</span>
                                <span className="text-rose-400 font-semibold text-sm">{advice.category}</span>
                             </div>
                             <span className="text-lg">{urgencyLevels.find(u => u.id === advice.urgency)?.emoji}</span>
                        </div>
                        <p className="text-slate-400 text-xs italic line-clamp-2">"{advice.situation}"</p>
                    </div>

                    <div className="bg-slate-800/70 border border-white/5 rounded-2xl p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <AlertCircle size={18} className="text-yellow-500" />
                            <h3 className="text-yellow-500 font-semibold">{t.awk_main_advice}</h3>
                        </div>
                        <p className="text-slate-200 text-sm leading-relaxed">{advice.mainAdvice}</p>
                    </div>

                    <div className="bg-slate-800/70 border border-white/5 rounded-2xl p-5">
                        <h3 className="text-white font-semibold mb-4">📋 {t.awk_steps}</h3>
                        <div className="flex flex-col gap-3">
                            {advice.steps.map((step, i) => (
                                <div key={i} className="flex gap-3 text-sm text-slate-300">
                                    <span className="text-slate-500 font-mono">{i+1}.</span>
                                    <span>{step}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                     <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-5">
                        <h3 className="text-green-400 font-semibold mb-3">💬 {t.awk_what_to_say}</h3>
                        <div className="flex flex-col gap-2">
                            {advice.whatToSay.map((say, i) => (
                                <p key={i} className="text-slate-300 text-sm italic">• "{say}"</p>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={() => setAdvice(null)}
                        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl mt-4"
                    >
                        {t.awk_new_situation}
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 pb-8">
            <div className="p-6 pt-8 flex items-center justify-between">
                <button onClick={() => onNavigate('dashboard')} className="text-white"><ArrowLeft size={24} /></button>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center"><Heart size={16} className="text-white" fill="white" /></div>
                    <span className="text-white text-lg font-medium">{t.dash_awk}</span>
                </div>
                <div className="w-8"></div>
            </div>

            <div className="px-6 flex flex-col gap-6">
                 {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}
                 
                 <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl">
                    <p className="text-rose-400 text-sm">{t.awk_description}</p>
                 </div>

                 <div>
                    <h3 className="text-white font-medium mb-3">{t.awk_category}</h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setCategory(cat.id)}
                                className={`px-4 py-3 rounded-2xl flex flex-col items-center gap-1 border min-w-[80px] transition-all ${
                                    category === cat.id 
                                    ? 'bg-rose-500 border-rose-400' 
                                    : 'bg-slate-800/80 border-slate-700'
                                }`}
                            >
                                <span className="text-xl">{cat.emoji}</span>
                                <span className="text-xs text-white whitespace-nowrap">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                 </div>

                 <div>
                    <h3 className="text-white font-medium mb-3">{t.awk_situation}</h3>
                    <textarea 
                        value={situation}
                        onChange={(e) => setSituation(e.target.value)}
                        placeholder={t.awk_situation_placeholder}
                        maxLength={500}
                        className="w-full bg-slate-800/50 text-slate-200 p-4 rounded-2xl border border-white/10 h-32 focus:outline-none focus:border-rose-500 transition-colors resize-none placeholder:text-slate-600"
                    />
                    <div className="text-right text-slate-600 text-xs mt-1">{situation.length}/500</div>
                 </div>

                 <div>
                    <h3 className="text-white font-medium mb-3">{t.awk_context} <span className="text-slate-500 text-xs font-normal">{t.conv_optional}</span></h3>
                    <textarea 
                        value={context}
                        onChange={(e) => setContext(e.target.value)}
                        placeholder={t.awk_context_placeholder}
                        maxLength={300}
                        className="w-full bg-slate-800/50 text-slate-200 p-4 rounded-2xl border border-white/10 h-24 focus:outline-none focus:border-rose-500 transition-colors resize-none placeholder:text-slate-600"
                    />
                 </div>

                 <div>
                    <h3 className="text-white font-medium mb-3">{t.awk_urgency}</h3>
                    <div className="flex gap-3">
                        {urgencyLevels.map(lvl => (
                            <button
                                key={lvl.id}
                                onClick={() => setUrgency(lvl.id)}
                                className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                                    urgency === lvl.id
                                    ? 'bg-rose-500/20 border-rose-500'
                                    : 'bg-slate-800/50 border-slate-700'
                                }`}
                            >
                                <span className="text-xl">{lvl.emoji}</span>
                                <span className="text-xs text-white">{lvl.label}</span>
                            </button>
                        ))}
                    </div>
                 </div>

                 <button 
                    onClick={handleGenerate}
                    disabled={!situation || !category || loading}
                    className="w-full bg-pink-600 hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl mt-2 flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <span>{t.awk_generate} 🪄✨</span>}
                </button>
            </div>
        </div>
    );
};

// --- Reply Suggestions Screen ---
export const ReplySuggestionsScreen: React.FC<FeatureProps> = ({ t, onNavigate }) => {
    const [messageText, setMessageText] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [tone, setTone] = useState('balanced');
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<ReplySuggestion | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const tones = [
        { id: 'friendly', emoji: '😊', label: t.tone_friendly },
        { id: 'professional', emoji: '💼', label: t.tone_professional },
        { id: 'balanced', emoji: '⚖️', label: t.tone_balanced },
        { id: 'flirty', emoji: '😏', label: t.tone_flirty },
        { id: 'witty', emoji: '🎭', label: t.tone_witty },
    ];

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGenerate = async () => {
        if (!messageText && !image) return;
        setLoading(true);
        setError(null);
        try {
            let base64Image = null;
            if (image) {
                base64Image = await fileToBase64(image);
            }
            const result = await generateReplies(messageText, base64Image, tone);
            setSuggestions(result);
        } catch (err) {
            setError(t.reply_error);
        } finally {
            setLoading(false);
        }
    };

    if (suggestions) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 pb-8 p-6 pt-8">
                <div className="flex justify-between items-center mb-6">
                    <button onClick={() => setSuggestions(null)} className="text-white"><ArrowLeft size={24} /></button>
                    <span className="text-white font-medium text-lg">{t.reply_your_suggestions}</span>
                    <button onClick={handleGenerate} className="text-slate-400 hover:text-white"><RefreshCw size={20} /></button>
                </div>

                <div className="flex flex-col gap-4">
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4 mb-2">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-purple-400 font-semibold text-sm capitalize">{suggestions.tone}</span>
                            {suggestions.fromImage && <span className="bg-yellow-500/20 text-yellow-400 text-[10px] px-2 py-0.5 rounded-full">📸 Image</span>}
                        </div>
                        <p className="text-slate-400 text-xs italic line-clamp-2">"{suggestions.originalMessage}"</p>
                    </div>

                    {suggestions.replies.map((reply, idx) => (
                        <div key={idx} className={`bg-slate-800/50 rounded-2xl p-4 border-2 ${idx === 0 ? 'border-purple-500/50' : 'border-white/5'}`}>
                            <div className="flex items-center gap-2 mb-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-purple-600' : 'bg-slate-700'}`}>
                                    {idx + 1}
                                </div>
                                {idx === 0 && (
                                    <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-1 rounded-lg font-medium">⭐ {t.reply_recommended}</span>
                                )}
                            </div>
                            
                            <div className={`p-4 rounded-xl mb-3 border-l-2 ${idx === 0 ? 'bg-purple-500/5 border-purple-500' : 'bg-slate-800 border-slate-600'}`}>
                                <p className="text-slate-100 text-sm leading-relaxed">{reply.text}</p>
                            </div>

                            <div className="flex gap-2 mb-3 items-start">
                                <span className="text-base">💡</span>
                                <p className="text-slate-400 text-xs mt-0.5">{reply.why}</p>
                            </div>

                            <button 
                                onClick={() => navigator.clipboard.writeText(reply.text)}
                                className="w-full py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg text-sm font-medium border border-purple-500/20 flex items-center justify-center gap-2 transition-colors"
                            >
                                <Copy size={14} /> {t.reply_copy}
                            </button>
                        </div>
                    ))}

                    <button 
                        onClick={() => setSuggestions(null)}
                        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl mt-4"
                    >
                        {t.reply_new_message}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 pb-8">
            <div className="p-6 pt-8 flex items-center justify-between">
                <button onClick={() => onNavigate('dashboard')} className="text-white"><ArrowLeft size={24} /></button>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center"><span className="text-lg">💬</span></div>
                    <span className="text-white text-lg font-medium">{t.dash_reply}</span>
                </div>
                <div className="w-8"></div>
            </div>

            <div className="px-6 flex flex-col gap-6">
                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}

                <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl">
                    <p className="text-purple-400 text-sm">{t.reply_description}</p>
                </div>

                {!image ? (
                    <>
                        <div>
                            <h3 className="text-white font-medium mb-3">{t.reply_message}</h3>
                            <textarea 
                                value={messageText}
                                onChange={(e) => setMessageText(e.target.value)}
                                placeholder={t.reply_placeholder}
                                className="w-full bg-slate-800/50 text-slate-200 p-4 rounded-2xl border border-white/10 h-36 focus:outline-none focus:border-purple-500 transition-colors resize-none placeholder:text-slate-600"
                            />
                        </div>
                        <div className="flex items-center gap-4 text-slate-600 text-sm">
                            <div className="h-px bg-white/10 flex-1"></div>
                            {t.reply_or}
                            <div className="h-px bg-white/10 flex-1"></div>
                        </div>
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-yellow-500/50 bg-slate-900/50 rounded-2xl p-6 flex flex-col items-center gap-2 hover:bg-slate-800/50 transition-colors"
                        >
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSelect} />
                            <span className="text-3xl">📸</span>
                            <span className="text-yellow-500 font-semibold">{t.reply_add_screenshot}</span>
                        </button>
                    </>
                ) : (
                    <div className="relative">
                        <h3 className="text-white font-medium mb-3">{t.reply_screenshot}</h3>
                        <div className="rounded-2xl overflow-hidden border border-white/10">
                            <img src={imagePreview!} alt="Screenshot" className="w-full max-h-64 object-contain bg-black/50" />
                        </div>
                        <button 
                             onClick={() => { setImage(null); setImagePreview(null); }}
                             className="text-red-400 text-sm mt-2 flex items-center gap-1 justify-center w-full"
                        >
                            <span className="font-bold">×</span> {t.reply_remove_image}
                        </button>
                    </div>
                )}

                <div>
                    <h3 className="text-white font-medium mb-3">{t.reply_tone}</h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                         {tones.map(tOption => (
                            <button 
                                key={tOption.id}
                                onClick={() => setTone(tOption.id)}
                                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm border transition-colors flex items-center gap-2 ${
                                    tone === tOption.id ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800/80 border-slate-700 text-slate-300'
                                }`}
                            >
                                <span>{tOption.emoji}</span>
                                <span>{tOption.label}</span>
                            </button>
                         ))}
                    </div>
                </div>

                <button 
                    onClick={handleGenerate}
                    disabled={(!messageText && !image) || loading}
                    className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl mt-2 flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <span>{t.reply_generate} 🪄✨</span>}
                </button>
            </div>
        </div>
    );
};

import React, { useState } from 'react';
import { MessageSquarePlus, X, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { AppTheme } from '../types';

interface FeedbackWidgetProps {
    theme: AppTheme;
}

type FeedbackType = 'feedback' | 'bug' | 'feature';

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({ theme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [feedbackType, setFeedbackType] = useState<FeedbackType>('feedback');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !message.trim()) return;

        setIsSubmitting(true);
        setSubmitStatus('idle');

        try {
            // Using Formspree - replace with your own endpoint
            // Sign up at https://formspree.io for free (50 submissions/month)
            const response = await fetch('https://formspree.io/f/mqarrrdl', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    type: feedbackType,
                    name: name,
                    email: email,
                    message: message,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                }),
            });

            if (response.ok) {
                setSubmitStatus('success');
                setTimeout(() => {
                    setIsOpen(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                    setFeedbackType('feedback');
                    setSubmitStatus('idle');
                }, 2000);
            } else {
                setSubmitStatus('error');
            }
        } catch (error) {
            console.error('Feedback submission error:', error);
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const typeOptions: { value: FeedbackType; label: string; emoji: string }[] = [
        { value: 'feedback', label: 'General Feedback', emoji: '💬' },
        { value: 'bug', label: 'Report a Bug', emoji: '🐛' },
        { value: 'feature', label: 'Feature Request', emoji: '✨' },
    ];

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-${theme}-500 to-${theme}-600 text-white shadow-lg hover:shadow-${theme}-500/30 hover:scale-110 transition-all duration-300 group`}
                title="Send Feedback"
            >
                <MessageSquarePlus size={24} className="group-hover:rotate-12 transition-transform" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
            </button>

            {/* Modal Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200"
                    onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}
                >
                    {/* Modal Content */}
                    <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                        {/* Header */}
                        <div className={`flex items-center justify-between p-4 border-b border-slate-800 bg-gradient-to-r from-${theme}-500/10 to-transparent`}>
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg bg-${theme}-500/20`}>
                                    <MessageSquarePlus size={20} className={`text-${theme}-400`} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-white">Send Feedback</h3>
                                    <p className="text-xs text-slate-400">We'd love to hear from you</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-4 space-y-4">
                            {/* Feedback Type Selection */}
                            <div className="grid grid-cols-3 gap-2">
                                {typeOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setFeedbackType(option.value)}
                                        className={`p-3 rounded-xl border text-center transition-all duration-200 ${feedbackType === option.value
                                            ? `bg-${theme}-500/20 border-${theme}-500/50 text-${theme}-300`
                                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                            }`}
                                    >
                                        <span className="text-xl block mb-1">{option.emoji}</span>
                                        <span className="text-xs font-medium">{option.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Name (Required) */}
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                                    Name <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name"
                                    required
                                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 transition-colors"
                                />
                            </div>

                            {/* Email (Required) */}
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                                    Email <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    required
                                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 transition-colors"
                                />
                            </div>

                            {/* Message */}
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                                    Message <span className="text-red-400">*</span>
                                </label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder={
                                        feedbackType === 'bug'
                                            ? "Describe the bug and steps to reproduce..."
                                            : feedbackType === 'feature'
                                                ? "Describe the feature you'd like to see..."
                                                : "Share your thoughts with us..."
                                    }
                                    rows={4}
                                    required
                                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 transition-colors resize-none"
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || !name.trim() || !email.trim() || !message.trim()}
                                className={`w-full py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-200 ${submitStatus === 'success'
                                    ? 'bg-emerald-500 text-white'
                                    : submitStatus === 'error'
                                        ? 'bg-red-500 text-white'
                                        : `bg-${theme}-500 hover:bg-${theme}-400 text-white disabled:opacity-50 disabled:cursor-not-allowed`
                                    }`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Sending...
                                    </>
                                ) : submitStatus === 'success' ? (
                                    <>
                                        <CheckCircle size={18} />
                                        Thank you!
                                    </>
                                ) : submitStatus === 'error' ? (
                                    <>
                                        <AlertCircle size={18} />
                                        Failed - Try Again
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Send Feedback
                                    </>
                                )}
                            </button>

                            <p className="text-[10px] text-slate-500 text-center">
                                Your feedback helps us improve Datawiz
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

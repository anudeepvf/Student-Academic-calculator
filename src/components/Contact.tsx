import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Check } from 'lucide-react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      
      // Auto reset success message
      setTimeout(() => setSubmitted(false), 5000);
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Get in Touch
        </h1>
        <p className="mt-4 text-lg text-slate-500 dark:text-slate-400">
          Have suggestions, feature requests, or found a bug? Drop us a message.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        
        {/* Info Area */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Contact Info</h3>
            
            <div className="flex items-start space-x-4">
              <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email Us</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mt-0.5">support@academicsuite.com</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Phone className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Call Support</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mt-0.5">+1 (555) 019-2834</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <MapPin className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Main Campus Office</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mt-0.5">University Plaza, Suite 400<br/>San Francisco, CA 94103</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Area */}
        <div className="md:col-span-3">
          <div className="glass-card rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Send Message</h3>

            {submitted ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-4 animate-scale-up">
                <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-lg">Message Sent Successfully!</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-sm">
                  Thank you for reaching out. We will read your suggestions and get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Message</label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your feedback or questions here..."
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all text-sm cursor-pointer"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

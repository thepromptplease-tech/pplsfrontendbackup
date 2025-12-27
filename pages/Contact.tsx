import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Send } from 'lucide-react';
import { Button, Toast } from '../components/ui/Shared';

export const Contact: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setTimeout(() => {
          setLoading(false);
          setShowToast(true);
      }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-primary-blue mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
      </Link>
      
      <div className="grid md:grid-cols-2 gap-12">
          <div>
              <h1 className="text-3xl md:text-4xl font-bold dark:text-white mb-4 font-heading">Get in touch</h1>
              <p className="text-gray-500 mb-8 leading-relaxed">
                  Have a question, suggestion, or just want to say hello? We'd love to hear from you. Fill out the form or reach us via email.
              </p>
              
              <div className="space-y-6">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-full flex items-center justify-center">
                          <Mail className="w-5 h-5" />
                      </div>
                      <div>
                          <h3 className="font-bold dark:text-white">Email</h3>
                          <p className="text-sm text-gray-500">support@promptplease.com</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 text-orange-600 rounded-full flex items-center justify-center">
                          <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                          <h3 className="font-bold dark:text-white">Office</h3>
                          <p className="text-sm text-gray-500">123 AI Boulevard, San Francisco, CA 94103</p>
                      </div>
                  </div>
              </div>
          </div>

          <div className="bg-white dark:bg-neutral-surface p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                      <label className="block text-sm font-bold dark:text-gray-300 mb-2">Name</label>
                      <input required type="text" className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white" placeholder="John Doe" />
                  </div>
                  <div>
                      <label className="block text-sm font-bold dark:text-gray-300 mb-2">Email</label>
                      <input required type="email" className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white" placeholder="john@example.com" />
                  </div>
                  <div>
                      <label className="block text-sm font-bold dark:text-gray-300 mb-2">Message</label>
                      <textarea required rows={4} className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white resize-none" placeholder="How can we help?" />
                  </div>
                  <Button type="submit" isLoading={loading} className="w-full">
                      <Send className="w-4 h-4 mr-2" /> Send Message
                  </Button>
              </form>
          </div>
      </div>

      <Toast message="Message sent! We'll get back to you soon." isVisible={showToast} onClose={() => setShowToast(false)} />
    </div>
  );
};
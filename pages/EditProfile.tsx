import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Save, AlertCircle, Globe, Link as LinkIcon, AtSign } from 'lucide-react';
import { Button, Toast } from '../components/ui/Shared';
import { useAuth } from '../services/authContext';

export const EditProfile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const [formData, setFormData] = useState({
      handle: user?.handle || '',
      custom_url: user?.handle || '',
      bio: user?.bio || '',
      website: user?.website || '',
      location: user?.location || '',
      artstation: '',
      deviantart: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
      setShowToast(true);
      // In a real app, update context user here
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <Button variant="ghost" onClick={() => navigate('/settings')} className="mb-6 pl-0">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Settings
      </Button>

      <h1 className="text-3xl font-bold dark:text-white mb-8">Edit Profile</h1>

      <div className="bg-white dark:bg-neutral-surface rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm">
          
          {/* Avatar */}
          <div className="flex items-center gap-6 mb-8">
              <div className="relative group cursor-pointer">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl text-white font-bold shadow-md" style={{backgroundColor: user?.avatar_color || '#ccc'}}>
                      {formData.handle?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-8 h-8 text-white" />
                  </div>
              </div>
              <div>
                  <h3 className="font-bold dark:text-white">Profile Photo</h3>
                  <p className="text-sm text-gray-500 mb-2">Recommended: 400x400px</p>
                  <Button variant="outline" size="sm">Change</Button>
              </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-sm font-bold dark:text-gray-300 mb-2">Display Name</label>
                      <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                          <input 
                            type="text" 
                            value={formData.handle}
                            onChange={e => setFormData({...formData, handle: e.target.value})}
                            className="w-full pl-8 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white"
                          />
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-bold dark:text-gray-300 mb-2">Profile URL</label>
                      <div className="relative flex items-center">
                          <span className="absolute left-3 text-gray-400 text-xs">promptplease.com/p/</span>
                          <input 
                            type="text" 
                            value={formData.custom_url}
                            onChange={e => setFormData({...formData, custom_url: e.target.value})}
                            className="w-full pl-36 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white"
                          />
                      </div>
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-bold dark:text-gray-300 mb-2">Bio</label>
                  <textarea 
                    rows={4}
                    value={formData.bio}
                    onChange={e => setFormData({...formData, bio: e.target.value})}
                    className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white text-sm"
                    placeholder="Tell us about yourself..."
                  />
                  <div className="text-right text-xs text-gray-400 mt-1">{formData.bio.length}/160</div>
              </div>

              <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100 dark:border-gray-800 pb-2">Social Links</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                          <label className="block text-xs font-bold dark:text-gray-400 mb-1">Website / Portfolio</label>
                          <div className="relative">
                              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input 
                                type="url" 
                                value={formData.website}
                                onChange={e => setFormData({...formData, website: e.target.value})}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white text-sm"
                                placeholder="https://your-portfolio.com"
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold dark:text-gray-400 mb-1">Location</label>
                          <input 
                            type="text" 
                            value={formData.location}
                            onChange={e => setFormData({...formData, location: e.target.value})}
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white text-sm"
                            placeholder="City, Country"
                          />
                      </div>
                      <div>
                          <label className="block text-xs font-bold dark:text-gray-400 mb-1">ArtStation</label>
                          <div className="relative">
                              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input 
                                type="text" 
                                value={formData.artstation}
                                onChange={e => setFormData({...formData, artstation: e.target.value})}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white text-sm"
                                placeholder="Username"
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold dark:text-gray-400 mb-1">DeviantArt</label>
                          <div className="relative">
                              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input 
                                type="text" 
                                value={formData.deviantart}
                                onChange={e => setFormData({...formData, deviantart: e.target.value})}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-primary-blue dark:text-white text-sm"
                                placeholder="Username"
                              />
                          </div>
                      </div>
                  </div>
              </div>

              <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                  <Button type="submit" isLoading={loading} size="lg">
                      <Save className="w-4 h-4 mr-2" /> Save Changes
                  </Button>
              </div>
          </form>
      </div>

      <Toast message="Profile updated successfully!" isVisible={showToast} onClose={() => setShowToast(false)} />
    </div>
  );
};
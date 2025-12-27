
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Toast } from '../components/ui/Shared';
import { mockApi } from '../services/mockDb';
import { Image as ImageIcon, Sparkles, Calendar, Save, X, UploadCloud, Clock, Eye } from 'lucide-react';
import { useAuth } from '../services/authContext';
import { Post } from '../types';

const ImageUpload = ({ image, setImage, error, setError }: { image: string, setImage: (s: string) => void, error: string, setError: (s: string) => void }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            setError('Invalid file type. Please upload an image.');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError('File too large. Max 5MB.');
            return;
        }
        
        setError('');
        setIsUploading(true);
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            setUploadProgress(progress);
            if (progress >= 100) {
                clearInterval(interval);
                setImage(URL.createObjectURL(file));
                setIsUploading(false);
                setUploadProgress(0);
            }
        }, 200);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">Image Result</label>
            {!image ? (
                <div 
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer relative overflow-hidden ${dragActive ? 'border-primary-blue bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
                    onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
                    onDragOver={(e) => { e.preventDefault(); }}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload')?.click()}
                >
                    <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files && handleFile(e.target.files[0])} />
                    
                    {isUploading ? (
                        <div className="flex flex-col items-center justify-center py-4">
                            <div className="w-full max-w-[200px] h-2 bg-gray-200 rounded-full overflow-hidden mb-2 mx-auto">
                                <div className="h-full bg-primary-blue transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                            </div>
                            <span className="text-xs text-primary-blue font-medium">Uploading... {uploadProgress}%</span>
                        </div>
                    ) : (
                        <>
                            <UploadCloud className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                            <p className="text-sm text-gray-500 font-medium">Click to upload or drag and drop</p>
                            <p className="text-xs text-gray-400 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
                        </>
                    )}
                    {error && <p className="text-red-500 text-xs mt-2 absolute bottom-2 left-0 right-0">{error}</p>}
                </div>
            ) : (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 group max-h-[300px]">
                    <img src={image} alt="Preview" className="w-full h-full object-contain bg-black/5" />
                    <button 
                        onClick={(e) => { e.preventDefault(); setImage(''); }}
                        className="absolute top-2 right-2 p-2 bg-black/60 text-white rounded-full hover:bg-red-500 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export const CreatePost: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [imgError, setImgError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    prompt_text: '',
    image_url: '',
    tags: '',
    model: '',
    description: '',
    scheduled_date: '',
    scheduled_time: ''
  });

  if (!isAuthenticated) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
              <h2 className="text-2xl font-bold mb-4 dark:text-white">Sign in to Create</h2>
              <p className="text-gray-500 mb-8 max-w-md">Join thousands of creators earning from their prompts.</p>
              <Button size="lg" onClick={() => login('google')}>Sign In with Google</Button>
          </div>
      );
  }

  const handleSubmit = async (e: React.FormEvent, isDraft = false) => {
    e.preventDefault();
    if (!formData.title || !formData.prompt_text) {
        setToastMsg('Title and Prompt are required');
        setShowToast(true);
        return;
    }

    setIsLoading(true);
    await mockApi.createPost({
        title: formData.title,
        prompt_text: formData.prompt_text,
        image_url: formData.image_url || undefined,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        model_tags: [formData.model || 'Unknown']
    });

    setIsLoading(false);
    
    if (isDraft) {
        setToastMsg('Draft saved');
        setShowToast(true);
    } else {
        setToastMsg('Post published!');
        setShowToast(true);
        setTimeout(() => navigate('/home'), 1000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 md:py-8 px-4 overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
            <h1 className="text-2xl md:text-3xl font-bold dark:text-white">Create Prompt</h1>
            <p className="text-gray-500 text-sm">Share your recipe for AI magic.</p>
        </div>
        <Button variant="outline" onClick={(e) => handleSubmit(e as any, true)} className="w-full sm:w-auto">
            <Save className="w-4 h-4 mr-2" /> Save Draft
        </Button>
      </div>
      
      <div className="space-y-8">
            <form onSubmit={(e) => handleSubmit(e)} className="bg-white dark:bg-neutral-surface p-4 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-8">
                
                <ImageUpload 
                    image={formData.image_url} 
                    setImage={(url) => setFormData({...formData, image_url: url})} 
                    error={imgError}
                    setError={setImgError}
                />

                <div className="space-y-2">
                    <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">Post Title</label>
                    <input 
                        required
                        type="text" 
                        className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-blue outline-none transition-all dark:text-white font-bold text-lg"
                        placeholder="e.g. Cyberpunk Detective Portrait"
                        value={formData.title}
                        onChange={e => setFormData({...formData, title: e.target.value})}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">Prompt Text</label>
                    <textarea 
                        required
                        className="w-full p-4 h-48 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-blue outline-none font-mono text-sm leading-relaxed dark:text-white"
                        placeholder="Paste your prompt exactly as it was used..."
                        value={formData.prompt_text}
                        onChange={e => setFormData({...formData, prompt_text: e.target.value})}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">Description</label>
                    <textarea 
                        className="w-full p-4 h-32 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-blue outline-none text-sm dark:text-white"
                        placeholder="Tell the community about this creation (optional)..."
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">Tags</label>
                        <input 
                            type="text" 
                            className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm dark:text-white"
                            placeholder="sci-fi, portrait, 8k"
                            value={formData.tags}
                            onChange={e => setFormData({...formData, tags: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-bold dark:text-gray-300 uppercase tracking-wide">AI Model</label>
                        <select 
                            className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-.sm dark:text-white outline-none focus:ring-2 focus:ring-primary-blue"
                            value={formData.model}
                            onChange={e => setFormData({...formData, model: e.target.value})}
                        >
                            <option value="">Select Model...</option>
                            <option value="Gemini (Imagen 3)">Gemini (Imagen 3)</option>
                            <option value="ChatGPT (DALL-E 3)">ChatGPT (DALL-E 3)</option>
                            <option value="Midjourney v6">Midjourney v6</option>
                            <option value="Flux.1">Flux.1</option>
                        </select>
                    </div>
                </div>

                {/* Scheduling Area */}
                <div className="pt-8 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="w-full sm:flex-1">
                             <button 
                                type="button"
                                onClick={() => setScheduleOpen(!scheduleOpen)}
                                className={`flex items-center justify-center text-sm w-full p-4 rounded-xl border transition-all ${scheduleOpen ? 'bg-primary-blue/10 border-primary-blue text-primary-blue' : 'bg-gray-100 dark:bg-gray-900 border-transparent text-gray-500'}`}
                             >
                                <Calendar className="w-4 h-4 mr-2" /> 
                                {scheduleOpen ? 'Scheduling Enabled' : 'Schedule for later'}
                             </button>
                             
                             {scheduleOpen && (
                                 <div className="mt-4 grid grid-cols-2 gap-2 animate-in slide-in-from-top-2">
                                    <input 
                                        type="date" 
                                        className="p-3 text-sm border rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-primary-blue"
                                        onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                                    />
                                    <input 
                                        type="time" 
                                        className="p-3 text-sm border rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-primary-blue"
                                        onChange={(e) => setFormData({...formData, scheduled_time: e.target.value})}
                                    />
                                 </div>
                             )}
                        </div>
                        <Button 
                            type="submit"
                            isLoading={isLoading} 
                            className="w-full sm:w-auto sm:min-w-[200px] h-14 text-lg shadow-lg"
                        >
                            <Sparkles className="w-5 h-5 mr-2" />
                            {scheduleOpen && formData.scheduled_date ? 'Schedule' : 'Publish'}
                        </Button>
                    </div>
                </div>
            </form>
      </div>
      <Toast message={toastMsg} isVisible={showToast} onClose={() => setShowToast(false)} />
    </div>
  );
};

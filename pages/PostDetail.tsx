
import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { mockApi } from '../services/mockDb';
import { Post, User } from '../types';
import { Copy, Heart, Share2, Tag, Loader2, ArrowLeft, Lock, Eye, Bookmark, Sparkles } from 'lucide-react';
import { Button, Toast, AdPlaceholderBox } from '../components/ui/Shared';
import { AdInterstitial } from '../components/AdInterstitial';
import { PostCard } from '../components/PostCard';

export const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [post, setPost] = useState<Post | undefined>(undefined);
  const [creator, setCreator] = useState<User | undefined>(undefined);
  const [similarPosts, setSimilarPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCopying, setIsCopying] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const fromProfile = location.state?.fromProfile;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (id) {
        const p = await mockApi.getPostById(id);
        setPost(p);
        if (p) {
            const u = await mockApi.getUser(p.creator_id);
            setCreator(u);
            if (!fromProfile) {
                const recs = await mockApi.getRecommended('similar');
                setSimilarPosts(recs.slice(0, 4));
            }
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [id, fromProfile]);

  const handleCopy = () => {
    setIsCopying(true);
  };

  const onCopyComplete = async () => {
    setIsCopying(false);
    if (post) {
        await navigator.clipboard.writeText(post.prompt_text);
        await mockApi.incrementCopy(post.id);
        setPost({ ...post, copies: post.copies + 1 });
        setToastMsg('Prompt copied to clipboard!');
        setShowToast(true);
        setIsRevealed(true);
    }
  };

  const handleSave = () => {
      setIsSaved(!isSaved);
      setToastMsg(isSaved ? 'Removed from saved' : 'Saved to collection');
      setShowToast(true);
  };

  const handleShare = () => {
      navigator.clipboard.writeText(window.location.href);
      setToastMsg('Link copied to clipboard!');
      setShowToast(true);
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary-blue" /></div>;
  if (!post) return <div className="p-10 text-center">Post not found</div>;

  return (
    <div className="max-w-6xl mx-auto pb-20 px-4 sm:px-6">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-primary-blue my-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to feed
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Col: Image */}
        <div className="lg:col-span-3">
             <div className="bg-white dark:bg-neutral-surface rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-lg lg:sticky lg:top-24">
                <div className="w-full bg-gray-100 dark:bg-gray-900 relative">
                    <img src={post.image_url} alt={post.title} className="w-full h-auto max-h-[80vh] object-contain mx-auto" />
                </div>
             </div>
        </div>

        {/* Right Col: Details */}
        <div className="lg:col-span-2 space-y-6">
             <div className="bg-white dark:bg-neutral-surface p-5 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div className="mb-6">
                    <h1 className="text-2xl sm:text-3xl font-bold mb-3 dark:text-white font-heading leading-tight">{post.title}</h1>
                    <div className="flex flex-wrap gap-2">
                        {post.model_tags.map(t => (
                            <span key={t} className="px-2 py-1 bg-primary-blue/10 text-primary-blue rounded text-[10px] font-bold uppercase tracking-wider">{t}</span>
                        ))}
                    </div>
                </div>

                {creator && (
                    <div className="flex items-center gap-4 py-4 border-t border-b border-gray-100 dark:border-gray-800 mb-6">
                        <Link to={`/creator/${creator.handle}`} className="shrink-0">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm" style={{backgroundColor: creator.avatar_color}}>
                                {creator.handle[0].toUpperCase()}
                            </div>
                        </Link>
                        <div className="min-w-0 flex-1">
                            <Link to={`/creator/${creator.handle}`} className="font-bold text-lg hover:underline dark:text-white font-heading truncate block">@{creator.handle}</Link>
                            <p className="text-xs text-gray-500 truncate">{creator.bio}</p>
                        </div>
                        <Button variant="outline" size="sm" className="ml-auto shrink-0">Follow</Button>
                    </div>
                )}

                <div className="flex gap-2 mb-8">
                    <Button variant="secondary" className="flex-1 gap-2 justify-center px-2" onClick={handleSave}>
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current text-primary-yellow' : ''}`} />
                        <span className="truncate">{isSaved ? 'Saved' : 'Save'}</span>
                    </Button>
                    <Button variant="secondary" className="flex-1 gap-2 justify-center px-2">
                        <Heart className="w-4 h-4" /> {post.likes}
                    </Button>
                    <Button variant="secondary" className="px-4" onClick={handleShare}>
                        <Share2 className="w-4 h-4" />
                    </Button>
                </div>

                <div className="bg-gray-50 dark:bg-black/20 p-5 rounded-xl border border-gray-200 dark:border-gray-700 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-500 text-xs uppercase tracking-widest flex items-center gap-2">
                            {isRevealed ? <Eye className="w-4 h-4"/> : <Lock className="w-4 h-4"/>} 
                            Prompt
                        </h3>
                        <div className="text-[10px] text-gray-500 font-bold bg-white dark:bg-gray-800 px-2 py-1 rounded-full border border-gray-200 dark:border-gray-700">{post.copies} COPIES</div>
                    </div>
                    
                    <div className="relative min-h-[120px]">
                        <p className={`font-mono text-sm leading-relaxed mb-6 transition-all duration-500 break-words ${isRevealed ? 'opacity-100 select-all blur-none text-gray-800 dark:text-gray-200' : 'opacity-50 select-none blur-md text-gray-400'}`}>
                            {post.prompt_text}
                        </p>
                        
                        {!isRevealed && (
                            <div className="absolute inset-0 flex items-center justify-center z-10">
                                <Button onClick={handleCopy} size="lg" className="shadow-xl scale-105" variant="accent">
                                    <Copy className="w-5 h-5 mr-2" />
                                    Copy to Reveal
                                </Button>
                            </div>
                        )}
                    </div>

                    {isRevealed && (
                         <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-bold uppercase tracking-wide rounded-lg flex items-center animate-in fade-in justify-center border border-green-200 dark:border-green-900">
                            <Copy className="w-4 h-4 mr-2" /> Copied!
                         </div>
                    )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                    {post.tags.map(tag => (
                        <span key={tag} className="flex items-center text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                            <Tag className="w-3 h-3 mr-1" /> {tag}
                        </span>
                    ))}
                </div>
             </div>

             <div className="hidden lg:block">
                 <AdPlaceholderBox className="h-64" />
             </div>
        </div>
      </div>

      {!fromProfile && similarPosts.length > 0 && (
          <div className="mt-20">
              <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center gap-2 font-heading">
                  <Sparkles className="w-5 h-5 text-primary-yellow" /> You Might Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {similarPosts.map(p => (
                      <PostCard key={p.id} post={p} variant="compact" />
                  ))}
              </div>
          </div>
      )}

      <div className="lg:hidden mt-8">
        <AdPlaceholderBox className="h-32" />
      </div>

      <AdInterstitial isOpen={isCopying} onComplete={onCopyComplete} />
      <Toast message={toastMsg} isVisible={showToast} onClose={() => setShowToast(false)} />
    </div>
  );
};

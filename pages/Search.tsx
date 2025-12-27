import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { mockApi } from '../services/mockDb';
import { Post, User } from '../types';
import { PostCard } from '../components/PostCard';
import { Loader2, Search as SearchIcon, X, Clock, User as UserIcon, Grid, Filter, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '../components/ui/Shared';

export const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts'|'creators'|'collections'>('posts');
  
  // Filters State
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterModel, setFilterModel] = useState('all');
  const [filterAspect, setFilterAspect] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'relevance'|'copied'|'liked'|'newest'>('relevance');

  // Fake History
  const [history] = useState(['cyberpunk', 'logo design', 'anime portrait', 'ui kit']);

  useEffect(() => {
    if (query) {
      setLoading(true);
      // Pass filters to mock API (Simulated)
      mockApi.getPosts({ search: query }).then(data => {
        let filtered = [...data];
        
        // --- Client Side Filter Simulation ---
        if (filterModel !== 'all') {
            filtered = filtered.filter(p => p.model_tags.some(m => m.includes(filterModel)));
        }
        if (filterCategory !== 'all') {
            filtered = filtered.filter(p => p.category === filterCategory);
        }
        
        // Sorting
        if (sortOrder === 'copied') filtered.sort((a,b) => b.copies - a.copies);
        if (sortOrder === 'liked') filtered.sort((a,b) => b.likes - a.likes);
        if (sortOrder === 'newest') filtered.sort((a,b) => b.created_at - a.created_at);

        setResults(filtered);
        setLoading(false);
      });
    } else {
        setResults([]);
    }
  }, [query, filterModel, filterCategory, sortOrder, filterAspect]);

  const handleClear = () => {
      setSearchParams({});
  };

  const handleSearchClick = (term: string) => {
      setSearchParams({ q: term });
  };

  // Empty State / History
  if (!query) {
      return (
          <div className="max-w-2xl mx-auto py-10 space-y-8">
              <div>
                  <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Recent Searches</h2>
                  <div className="space-y-2">
                      {history.map(item => (
                          <button key={item} onClick={() => handleSearchClick(item)} className="flex items-center w-full p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors group">
                              <Clock className="w-4 h-4 text-gray-400 mr-3" />
                              <span className="text-gray-700 dark:text-gray-300">{item}</span>
                              <div className="ml-auto opacity-0 group-hover:opacity-100 text-xs text-gray-400">Search again</div>
                          </button>
                      ))}
                  </div>
              </div>

              <div>
                  <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Popular Categories</h2>
                  <div className="flex flex-wrap gap-2">
                      {mockApi.getCategories().slice(0, 8).map(cat => (
                          <button key={cat} onClick={() => handleSearchClick(cat)} className="px-4 py-2 bg-white dark:bg-neutral-surface border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium hover:border-primary-blue transition-colors">
                              {cat}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      );
  }

  // Results State
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold dark:text-white">
                Results for "{query}"
            </h1>
            <button onClick={handleClear} className="text-sm text-primary-blue hover:underline">Clear Search</button>
        </div>
        
        {/* Results Tabs & Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-gray-800 gap-4">
            <div className="flex">
                <button 
                    onClick={() => setActiveTab('posts')}
                    className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'posts' ? 'border-primary-blue text-primary-blue' : 'border-transparent text-gray-500'}`}
                >
                    Posts
                </button>
                <button 
                    onClick={() => setActiveTab('creators')}
                    className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'creators' ? 'border-primary-blue text-primary-blue' : 'border-transparent text-gray-500'}`}
                >
                    Creators
                </button>
            </div>
            
            <button 
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg mb-2 md:mb-0 transition-colors ${filtersOpen ? 'bg-primary-blue text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
                <SlidersHorizontal className="w-4 h-4" /> Filters {filtersOpen ? 'On' : 'Off'}
            </button>
        </div>

        {/* Advanced Filters Panel */}
        {filtersOpen && (
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 animate-in slide-in-from-top-2">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Sort By</label>
                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)} className="w-full p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm">
                        <option value="relevance">Relevance</option>
                        <option value="copied">Most Copied</option>
                        <option value="liked">Most Liked</option>
                        <option value="newest">Newest</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">AI Model</label>
                    <select value={filterModel} onChange={(e) => setFilterModel(e.target.value)} className="w-full p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm">
                        <option value="all">All Models</option>
                        <option value="Gemini">Gemini</option>
                        <option value="DALL-E">DALL-E 3</option>
                        <option value="Midjourney">Midjourney</option>
                        <option value="Stable Diffusion">Stable Diffusion</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Aspect Ratio</label>
                    <select value={filterAspect} onChange={(e) => setFilterAspect(e.target.value)} className="w-full p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm">
                        <option value="all">Any Aspect</option>
                        <option value="square">Square (1:1)</option>
                        <option value="portrait">Portrait (9:16)</option>
                        <option value="landscape">Landscape (16:9)</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                    <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="w-full p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm">
                        <option value="all">All Categories</option>
                        {mockApi.getCategories().map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
            </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-blue" /></div>
      ) : activeTab === 'posts' ? (
        results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {results.map(post => <PostCard key={post.id} post={post} />)}
            </div>
        ) : (
            <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <SearchIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">No prompts found</h3>
                <p className="text-gray-500">Try adjusting your filters.</p>
            </div>
        )
      ) : (
          <div className="text-center py-20 text-gray-500">
              {activeTab === 'creators' ? 'Creator search coming soon.' : 'Collection search coming soon.'}
          </div>
      )}
    </div>
  );
};
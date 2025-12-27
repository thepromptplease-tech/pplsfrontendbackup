import React, { useEffect, useState } from 'react';
import { mockApi } from '../services/mockDb';
import { DailyStat, TrafficSource, AudienceStat, Post } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Loader2, Download, TrendingUp, Users, Copy, DollarSign, MousePointer2, Bell, Edit3, Calendar, Trash, Target, Plus } from 'lucide-react';
import { Button, AdPlaceholderBox, Modal } from '../components/ui/Shared';
import { Link } from 'react-router-dom';

// New Goal Widget Component
const GoalWidget = () => {
    const [goalType, setGoalType] = useState<'copies' | 'earnings'>('copies');
    const [target, setTarget] = useState(5000);
    const [current, setCurrent] = useState(3240); // Mock current progress
    
    const percentage = Math.min(100, Math.round((current / target) * 100));

    return (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 text-white shadow-lg border border-gray-700">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-white/10 rounded-lg"><Target className="w-5 h-5 text-green-400" /></div>
                    <h3 className="font-bold">Monthly Goal</h3>
                </div>
                <button className="text-xs text-gray-400 hover:text-white bg-white/5 px-2 py-1 rounded">Edit</button>
            </div>
            
            <div className="mb-4">
                <div className="flex justify-between items-end mb-2">
                    <span className="text-3xl font-bold font-heading">{current.toLocaleString()}</span>
                    <span className="text-sm text-gray-400">/ {target.toLocaleString()} {goalType}</span>
                </div>
                <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-green-400 to-emerald-600 transition-all duration-1000 ease-out"
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>
            </div>
            
            <p className="text-xs text-gray-400">
                You're {percentage}% of the way there! {target - current} more to go.
            </p>
        </div>
    );
};

export const CreatorStudio: React.FC = () => {
  const [stats, setStats] = useState<{ daily: DailyStat[], sources: TrafficSource[], audienceGeo: AudienceStat[], audienceTime: AudienceStat[] } | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'audience' | 'notifications'>('overview');
  const [contentSubTab, setContentSubTab] = useState<'published' | 'drafts' | 'scheduled'>('published');
  
  // Modal State
  const [selectedPostInsight, setSelectedPostInsight] = useState<Post | null>(null);

  // Mock Notifications
  const notifications = [
      { id: 1, type: 'like', user: 'alex_art', text: 'liked your post "Cyberpunk City"', time: '2h ago' },
      { id: 2, type: 'copy', user: 'design_pro', text: 'copied "Minimalist Logo"', time: '4h ago' },
      { id: 3, type: 'follow', user: 'new_fan_99', text: 'started following you', time: '1d ago' },
      { id: 4, type: 'system', user: 'PromptPlease', text: 'Your earnings for October are ready.', time: '2d ago' },
  ];

  // Mock Drafts
  const drafts = [
      { id: 'd1', title: 'Fantasy Landscape V2', updated: '2 hours ago' },
      { id: 'd2', title: 'Untitled Draft 4', updated: '1 day ago' },
  ];

  useEffect(() => {
    const init = async () => {
        const s = await mockApi.getAnalytics();
        setStats(s);
        const currentUser = mockApi.getCurrentUser();
        const p = await mockApi.getCreatorPosts(currentUser.id);
        setPosts(p);
        setLoading(false);
    }
    init();
  }, []);

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary-yellow" /></div>;
  if (!stats) return <div>Error loading stats</div>;

  // Use Orange as primary, Blue as secondary for charts
  const COLORS = ['#F17720', '#0474BA', '#FFD54A', '#F59E0B', '#6B7280'];

  const StatCard = ({ title, value, icon: Icon, color, subtext }: any) => (
    <div className="bg-white dark:bg-neutral-surface p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden">
        <div className="flex justify-between items-start relative z-10">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
                <h3 className="text-2xl font-bold dark:text-white">{value}</h3>
                {subtext && <p className="text-xs text-green-500 mt-2 flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> {subtext}</p>}
            </div>
            <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-opacity-100`}>
                <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
            </div>
        </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
             <h1 className="text-2xl font-bold dark:text-white">Channel Dashboard</h1>
             <p className="text-gray-500">Manage your content and insights.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" size="sm" className="flex-1 md:flex-none justify-center">
                <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button size="sm" onClick={() => setActiveTab('notifications')} variant="ghost" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>
        </div>
      </div>

      {/* Sub-Nav */}
      <div className="border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar">
         <div className="flex gap-8 min-w-max px-1">
            <button onClick={() => setActiveTab('overview')} className={`py-3 border-b-2 font-medium whitespace-nowrap ${activeTab === 'overview' ? 'border-primary-yellow text-primary-yellow' : 'border-transparent text-gray-500'}`}>Overview</button>
            <button onClick={() => setActiveTab('content')} className={`py-3 border-b-2 font-medium whitespace-nowrap ${activeTab === 'content' ? 'border-primary-yellow text-primary-yellow' : 'border-transparent text-gray-500'}`}>Content</button>
            <button onClick={() => setActiveTab('audience')} className={`py-3 border-b-2 font-medium whitespace-nowrap ${activeTab === 'audience' ? 'border-primary-yellow text-primary-yellow' : 'border-transparent text-gray-500'}`}>Audience</button>
            <button onClick={() => setActiveTab('notifications')} className={`py-3 border-b-2 font-medium whitespace-nowrap ${activeTab === 'notifications' ? 'border-primary-yellow text-primary-yellow' : 'border-transparent text-gray-500'}`}>Notifications</button>
         </div>
      </div>

      {/* --- OVERVIEW TAB --- */}
      {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Stats (2 cols) */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <StatCard title="Total Views" value="45.2K" icon={Users} color="bg-blue-500" subtext="+12% vs last period" />
                    <StatCard title="Total Copies" value="8,902" icon={Copy} color="bg-orange-500" subtext="+5.4% conversion rate" />
                    <StatCard title="Est. Earnings" value="$420.50" icon={DollarSign} color="bg-yellow-500" subtext="RPM $9.30" />
                    <StatCard title="Click-Through Rate" value="12.4%" icon={MousePointer2} color="bg-purple-500" subtext="Top 10% of creators" />
                </div>
                {/* Goal Widget (1 col) */}
                <div className="lg:col-span-1">
                    <GoalWidget />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white dark:bg-neutral-surface p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold dark:text-white">Views & Earnings</h3>
                        <div className="flex items-center gap-4 text-xs">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Views</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span> Earnings</span>
                        </div>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.daily}>
                                <defs>
                                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0474BA" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#0474BA" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#F17720" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#F17720" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" hide />
                                <YAxis yAxisId="left" hide />
                                <YAxis yAxisId="right" orientation="right" hide />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB', borderRadius: '8px' }}
                                    itemStyle={{ color: '#F9FAFB' }}
                                />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                                <Area yAxisId="left" type="monotone" dataKey="views" stroke="#0474BA" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                                <Area yAxisId="right" type="monotone" dataKey="earnings" stroke="#F17720" strokeWidth={2} fillOpacity={1} fill="url(#colorEarnings)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart */}
                <div className="bg-white dark:bg-neutral-surface p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    <h3 className="text-lg font-bold mb-2 dark:text-white">Traffic Sources</h3>
                    <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.sources}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {stats.sources.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="space-y-3 mt-4">
                        {stats.sources.map((source, idx) => (
                            <div key={source.name} className="flex justify-between text-sm items-center">
                                <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[idx % COLORS.length]}}></span>
                                    {source.name}
                                </span>
                                <span className="font-bold dark:text-white">{source.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          </div>
      )}

      {/* --- CONTENT TAB --- */}
      {activeTab === 'content' && (
          <div className="bg-white dark:bg-neutral-surface rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm animate-in fade-in">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30">
                  <div className="flex gap-4">
                      <button onClick={() => setContentSubTab('published')} className={`text-sm font-bold ${contentSubTab === 'published' ? 'text-primary-blue' : 'text-gray-500'}`}>Published</button>
                      <button onClick={() => setContentSubTab('drafts')} className={`text-sm font-bold ${contentSubTab === 'drafts' ? 'text-primary-blue' : 'text-gray-500'}`}>Drafts</button>
                      <button onClick={() => setContentSubTab('scheduled')} className={`text-sm font-bold ${contentSubTab === 'scheduled' ? 'text-primary-blue' : 'text-gray-500'}`}>Scheduled</button>
                  </div>
                  <Link to="/create"><Button size="sm" variant="accent">New Post</Button></Link>
              </div>
              
              <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[600px]">
                      <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500">
                          <tr>
                              <th className="px-6 py-3 font-medium">Post</th>
                              <th className="px-6 py-3 font-medium">Date</th>
                              {contentSubTab === 'published' && <th className="px-6 py-3 font-medium">Views</th>}
                              {contentSubTab === 'published' && <th className="px-6 py-3 font-medium">Copies</th>}
                              <th className="px-6 py-3 font-medium text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {contentSubTab === 'published' && posts.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                  <td className="px-6 py-4 dark:text-gray-300 flex items-center gap-3">
                                      <img src={p.image_url} className="w-10 h-10 rounded object-cover" alt="" />
                                      <span className="font-medium truncate max-w-[200px]">{p.title}</span>
                                  </td>
                                  <td className="px-6 py-4 dark:text-gray-400">{new Date(p.created_at).toLocaleDateString()}</td>
                                  <td className="px-6 py-4 dark:text-gray-300">{p.views}</td>
                                  <td className="px-6 py-4 dark:text-gray-300">{p.copies}</td>
                                  <td className="px-6 py-4 text-right">
                                      <Button size="sm" variant="outline" onClick={() => setSelectedPostInsight(p)}>Insights</Button>
                                  </td>
                              </tr>
                          ))}
                          
                          {contentSubTab === 'drafts' && drafts.map(d => (
                              <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                  <td className="px-6 py-4 dark:text-gray-300 font-medium">{d.title}</td>
                                  <td className="px-6 py-4 dark:text-gray-400">Updated {d.updated}</td>
                                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                                      <Button size="sm" variant="ghost"><Edit3 className="w-4 h-4" /></Button>
                                      <Button size="sm" variant="ghost" className="text-red-500"><Trash className="w-4 h-4" /></Button>
                                  </td>
                              </tr>
                          ))}

                          {contentSubTab === 'scheduled' && (
                              <tr>
                                  <td colSpan={5} className="text-center py-8 text-gray-500">No scheduled posts.</td>
                              </tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {/* --- AUDIENCE TAB --- */}
      {activeTab === 'audience' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in">
              <div className="bg-white dark:bg-neutral-surface p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <h3 className="text-lg font-bold mb-6 dark:text-white">Top Geographies</h3>
                  <div className="space-y-4">
                      {stats.audienceGeo.map(geo => (
                          <div key={geo.label} className="flex items-center justify-between">
                              <span className="text-gray-600 dark:text-gray-300 text-sm">{geo.label}</span>
                              <div className="flex-1 mx-4 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-blue-500" style={{width: `${geo.value}%`}} />
                              </div>
                              <span className="text-sm font-bold dark:text-white w-10 text-right">{geo.value}%</span>
                          </div>
                      ))}
                  </div>
              </div>

              <div className="bg-white dark:bg-neutral-surface p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                   <h3 className="text-lg font-bold mb-6 dark:text-white">When your viewers are active</h3>
                   <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.audienceTime}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                                <XAxis dataKey="label" fontSize={12} stroke="#6B7280" />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB', borderRadius: '8px' }}
                                    cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
                                />
                                <Bar dataKey="value" fill="#F17720" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                   </div>
              </div>
          </div>
      )}

      {/* --- NOTIFICATIONS TAB --- */}
      {activeTab === 'notifications' && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-neutral-surface rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 font-bold dark:text-white">Recent Activity</div>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {notifications.map(n => (
                      <div key={n.id} className="p-4 flex gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                              n.type === 'like' ? 'bg-red-100 text-red-500' : 
                              n.type === 'copy' ? 'bg-orange-100 text-orange-500' :
                              n.type === 'follow' ? 'bg-blue-100 text-blue-500' : 'bg-gray-100 text-gray-500'
                          }`}>
                              {n.type === 'like' && <Users className="w-5 h-5" />}
                              {n.type === 'copy' && <Copy className="w-5 h-5" />}
                              {n.type === 'follow' && <Users className="w-5 h-5" />}
                              {n.type === 'system' && <Bell className="w-5 h-5" />}
                          </div>
                          <div>
                              <p className="text-sm dark:text-gray-200"><span className="font-bold">@{n.user}</span> {n.text}</p>
                              <p className="text-xs text-gray-500 mt-1">{n.time}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Post Insights Modal */}
      <Modal isOpen={!!selectedPostInsight} onClose={() => setSelectedPostInsight(null)} title="Post Insights">
          {selectedPostInsight && (
              <div className="space-y-6">
                  <div className="flex gap-4 items-center">
                      <img src={selectedPostInsight.image_url} className="w-16 h-16 rounded-lg object-cover" alt="" />
                      <div>
                          <h4 className="font-bold dark:text-white line-clamp-1">{selectedPostInsight.title}</h4>
                          <p className="text-xs text-gray-500">Posted {new Date(selectedPostInsight.created_at).toLocaleDateString()}</p>
                      </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                          <div className="text-2xl font-bold dark:text-white">{selectedPostInsight.views}</div>
                          <div className="text-xs text-gray-500 uppercase">Views</div>
                      </div>
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                          <div className="text-2xl font-bold dark:text-white">{selectedPostInsight.copies}</div>
                          <div className="text-xs text-gray-500 uppercase">Copies</div>
                      </div>
                  </div>
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300">
                      <strong>Tip:</strong> This post is performing 20% better than your average. Create more like this!
                  </div>
              </div>
          )}
      </Modal>

      <AdPlaceholderBox className="w-full h-24" />
    </div>
  );
};
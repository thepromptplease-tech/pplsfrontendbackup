import { User, Post, DailyStat, TrafficSource, PostCategory, PayoutItem, AudienceStat } from '../types';

// --- GENERATORS ---

const CATEGORIES: PostCategory[] = [
  'Realistic', 'Anime', 'Fashion', 'Product', 'Cinematic', 'UI/UX', 'Logo', 
  'Writing', '3D', 'Illustration', 'Abstract', 'Wallpaper', 'Fantasy', 'Architecture'
];

const COMING_SOON_CATEGORIES = ['Writing', 'Web Design', 'Graphic Design'];

const COLLECTIONS = [
  "Cinematic Portraits", "Anime Fashion Mashups", "Product Shots / E-commerce",
  "UI and App Screens", "3D Worlds", "Fantasy & Dream Worlds", "Wallpapers", "AI Writing Starters"
];

const SAMPLE_PROMPTS = [
  "Create an image of a futuristic city with neon lights reflecting on wet pavement, cyberpunk style, 8k resolution, cinematic lighting.",
  "Generate a portrait of a warrior princess with intricate golden armor, forest background, soft bokeh, detailed textures.",
  "Design a minimalist logo for a coffee shop, vector style, flat colors, clean lines, white background.",
  "Create an isometric 3D render of a cozy study room, lo-fi aesthetic, warm lighting, high detail.",
  "Generate a fashion editorial shot of a model wearing avant-garde plastic clothing, studio lighting, bold makeup, vogue style.",
  "Create a product photography shot of a luxury perfume bottle on a marble surface, water splashes, high speed photography.",
  "Generate an anime style character, silver hair, glowing blue eyes, holding a magical staff, dynamic pose, cel shaded.",
  "Create an oil painting of a stormy ocean, dramatic waves, dark clouds, renaissance style, textured brushstrokes.",
  "Design a UI for a travel app, mobile interface, clean layout, pastel color palette, user friendly.",
  "Generate a macro photography shot of a dew drop on a leaf, extreme detail, natural lighting, fresh atmosphere."
];

// Helper to create users
const createCreators = (count: number): User[] => {
  const creators: User[] = [];
  for (let i = 0; i < count; i++) {
    creators.push({
      id: `u${i + 100}`,
      handle: `creator_${i + 1}`,
      bio: `Digital artist specializing in ${CATEGORIES[i % CATEGORIES.length]} AI art. Creating daily prompts for the community.`,
      ig_link: `https://instagram.com/creator_${i + 1}`,
      created_at: Date.now() - Math.random() * 10000000000,
      following: [],
      followers_count: Math.floor(Math.random() * 50000) + 100,
      saved_posts: [],
      role: 'creator',
      location: i % 3 === 0 ? 'Los Angeles, CA' : i % 3 === 1 ? 'Tokyo, Japan' : 'London, UK',
      avatar_color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      earnings: {
        balance: Math.floor(Math.random() * 2000),
        lifetime: Math.floor(Math.random() * 10000),
        last_month: Math.floor(Math.random() * 500)
      }
    });
  }
  // Add current user
  creators.push({
    id: 'me',
    handle: 'user_dev',
    bio: 'Explorer of latent spaces. I love creating sci-fi and abstract visuals.',
    ig_link: null,
    created_at: Date.now(),
    following: ['u100', 'u102', 'u105'],
    followers_count: 12,
    saved_posts: [],
    role: 'creator',
    avatar_color: '#1E88E5',
    location: 'New York, USA',
    earnings: { balance: 420.50, lifetime: 1250.00, last_month: 120.00 }
  });
  return creators;
};

// Helper to create posts
const createPosts = (creators: User[], count: number): Post[] => {
  const posts: Post[] = [];
  for (let i = 0; i < count; i++) {
    const creator = creators[Math.floor(Math.random() * (creators.length - 1))]; // Exclude 'me' mostly
    const category = CATEGORIES[i % CATEGORIES.length];
    const isSponsored = i % 20 === 0 && i !== 0; // Every 20th post is sponsored
    
    posts.push({
      id: `p${i + 1000}`,
      creator_id: isSponsored ? 'sponsor' : creator.id,
      title: isSponsored ? 'Sponsored Content' : `${category} Inspiration #${i + 1}`,
      image_url: `https://picsum.photos/seed/${i + 1000}/${i % 3 === 0 ? '800/450' : i % 3 === 1 ? '600/800' : '800/800'}`,
      prompt_text: SAMPLE_PROMPTS[i % SAMPLE_PROMPTS.length],
      category: category,
      tags: [category.toLowerCase(), 'ai art', 'inspiration', 'prompt', 'gemini', 'chatgpt'],
      model_tags: ['Gemini (Imagen 3)', 'ChatGPT (DALL-E 3)', 'Gemini 1.5 Pro'],
      created_at: Date.now() - Math.floor(Math.random() * 60 * 24 * 60 * 60 * 1000), // Last 60 days
      views: Math.floor(Math.random() * 10000) + 500,
      copies: Math.floor(Math.random() * 2000) + 50,
      likes: Math.floor(Math.random() * 1000) + 20,
      is_sponsored: isSponsored,
      sponsored_brand: isSponsored ? 'Google Cloud' : undefined,
      collection: Math.random() > 0.7 ? COLLECTIONS[Math.floor(Math.random() * COLLECTIONS.length)] : undefined
    });
  }
  return posts;
};

// --- PERSISTENCE ---

const getStorage = <T>(key: string, initial: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initial;
  } catch {
    return initial;
  }
};

const setStorage = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Initialize Data
const storedUsers = getStorage<User[]>('pp_users', []);
const storedPosts = getStorage<Post[]>('pp_posts', []);

let USERS = storedUsers.length > 0 ? storedUsers : createCreators(25);
let POSTS = storedPosts.length > 0 ? storedPosts : createPosts(USERS, 100);

if (storedUsers.length === 0) {
    setStorage('pp_users', USERS);
    setStorage('pp_posts', POSTS);
}

// --- API ---

export const mockApi = {
  getPosts: async (options?: { 
    limit?: number; 
    category?: string; 
    sort?: 'new' | 'trending' | 'popular'; 
    search?: string;
    collection?: string;
  }): Promise<Post[]> => {
    let result = [...POSTS];

    if (options?.category) {
        result = result.filter(p => p.category === options.category);
    }
    
    if (options?.collection) {
        result = result.filter(p => p.collection === options.collection);
    }

    if (options?.search) {
        const q = options.search.toLowerCase();
        result = result.filter(p => 
            p.title.toLowerCase().includes(q) || 
            p.prompt_text.toLowerCase().includes(q) ||
            p.tags.some(t => t.toLowerCase().includes(q)) ||
            (p.is_sponsored && options.search === 'ad') // Debug trigger
        );
    }

    if (options?.sort) {
        if (options.sort === 'new') result.sort((a, b) => b.created_at - a.created_at);
        if (options.sort === 'popular') result.sort((a, b) => b.likes - a.likes);
        if (options.sort === 'trending') result.sort((a, b) => b.copies - a.copies);
    } else {
        // Default default sort is mixed (shuffle slightly to look organic) but time weighted
        result.sort((a, b) => b.created_at - a.created_at);
    }

    if (options?.limit) {
        result = result.slice(0, options.limit);
    }

    return new Promise(resolve => setTimeout(() => resolve(result), 300));
  },

  getFeed: async (type: 'foryou' | 'following'): Promise<Post[]> => {
      // Simulate feed logic
      const currentUser = USERS.find(u => u.id === 'me');
      if (type === 'following') {
          // Filter posts by creators the user follows
          const followingIds = currentUser?.following || [];
          const feed = POSTS.filter(p => followingIds.includes(p.creator_id)).sort((a,b) => b.created_at - a.created_at);
          return new Promise(resolve => setTimeout(() => resolve(feed), 400));
      } else {
          // For You: Mix of popular, new, and random sponsored
          // We will shuffle the posts a bit to mimic a recommendation engine
          const feed = [...POSTS].sort(() => 0.5 - Math.random()).slice(0, 40);
          return new Promise(resolve => setTimeout(() => resolve(feed), 500));
      }
  },

  getRecommended: async (reason: string): Promise<Post[]> => {
      // Stub for "Because you viewed..."
      const feed = [...POSTS].filter(p => !p.is_sponsored).sort(() => 0.5 - Math.random()).slice(0, 8);
      return new Promise(resolve => setTimeout(() => resolve(feed), 300));
  },

  getPostById: async (id: string): Promise<Post | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(POSTS.find(p => p.id === id)), 200));
  },

  getUser: async (id: string): Promise<User | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(USERS.find(u => u.id === id)), 200));
  },

  getUserByHandle: async (handle: string): Promise<User | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(USERS.find(u => u.handle === handle)), 200));
  },

  getCreatorPosts: async (creatorId: string): Promise<Post[]> => {
    return new Promise(resolve => setTimeout(() => resolve(POSTS.filter(p => p.creator_id === creatorId)), 300));
  },

  createPost: async (postData: Partial<Post>): Promise<Post> => {
    const newPost: Post = {
      id: `p${Date.now()}`,
      creator_id: 'me',
      title: postData.title || 'Untitled',
      image_url: postData.image_url || `https://picsum.photos/800/800?random=${Date.now()}`,
      prompt_text: postData.prompt_text || '',
      category: postData.category || 'Abstract',
      tags: postData.tags || [],
      model_tags: postData.model_tags || [],
      created_at: Date.now(),
      views: 0,
      copies: 0,
      likes: 0,
      is_sponsored: false
    };
    POSTS = [newPost, ...POSTS];
    setStorage('pp_posts', POSTS);
    return new Promise(resolve => setTimeout(() => resolve(newPost), 500));
  },

  incrementCopy: async (postId: string): Promise<void> => {
    const index = POSTS.findIndex(p => p.id === postId);
    if (index !== -1) {
      POSTS[index].copies += 1;
      setStorage('pp_posts', POSTS);
    }
  },

  getCurrentUser: (): User => {
    return USERS.find(u => u.id === 'me') || USERS[0];
  },

  getAnalytics: async (): Promise<{ 
    daily: DailyStat[], 
    sources: TrafficSource[], 
    payouts: PayoutItem[],
    audienceGeo: AudienceStat[],
    audienceTime: AudienceStat[]
  }> => {
    // Generate 30 days of data
    const daily: DailyStat[] = Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 86400000).toISOString().split('T')[0],
      views: Math.floor(Math.random() * 2000) + 500,
      copies: Math.floor(Math.random() * 300) + 20,
      earnings: parseFloat((Math.random() * 15).toFixed(2))
    }));

    const sources: TrafficSource[] = [
      { name: 'For You Feed', value: 45 },
      { name: 'Search', value: 20 },
      { name: 'Profile Page', value: 15 },
      { name: 'Explore Grid', value: 15 },
      { name: 'External', value: 5 },
    ];

    const payouts: PayoutItem[] = [
        { id: 'pay1', date: '2023-10-01', amount: 124.50, status: 'Paid', source: 'Ad Revenue' },
        { id: 'pay2', date: '2023-09-01', amount: 98.20, status: 'Paid', source: 'Ad Revenue' },
        { id: 'pay3', date: '2023-11-01', amount: 156.00, status: 'Scheduled', source: 'Ad Revenue' },
    ];

    const audienceGeo: AudienceStat[] = [
        { label: 'United States', value: 40 },
        { label: 'United Kingdom', value: 15 },
        { label: 'Germany', value: 10 },
        { label: 'Brazil', value: 8 },
        { label: 'Other', value: 27 },
    ];

    const audienceTime: AudienceStat[] = [
        { label: '0-4h', value: 5 },
        { label: '4-8h', value: 12 },
        { label: '8-12h', value: 35 },
        { label: '12-16h', value: 28 },
        { label: '16-20h', value: 15 },
        { label: '20-24h', value: 5 },
    ];

    return new Promise(resolve => setTimeout(() => resolve({ daily, sources, payouts, audienceGeo, audienceTime }), 600));
  },
  
  getCollections: (): string[] => COLLECTIONS,
  getCategories: (): string[] => CATEGORIES,
  getComingSoonCategories: (): string[] => COMING_SOON_CATEGORIES
};
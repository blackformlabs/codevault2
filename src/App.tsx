import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Download, ChevronLeft, Trash2, Settings2, FileArchive, Edit2, X, Send } from 'lucide-react';

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string;
  file_name: string;
  created_at: number;
}

const slideRight = {
  initial: { x: '100%', opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: '100%', opacity: 0 },
  transition: { type: 'spring', bounce: 0.2, duration: 0.5 }
};

const slideUp = {
  initial: { y: '100%', opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: '100%', opacity: 0 },
  transition: { type: 'spring', bounce: 0.2, duration: 0.5 }
};

function ProjectList({ 
  projects, categories, searchQuery, setSearchQuery, 
  selectedCategory, setSelectedCategory, onSelect, onAdd, onManageCategories,
  isLoading, sortBy, setSortBy
}: any) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 flex flex-col bg-black z-0"
    >
      <div className="px-6 pt-12 pb-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-semibold tracking-tight">Vault.</h1>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-900 text-zinc-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-800 focus:outline-none focus:border-zinc-600 appearance-none cursor-pointer"
          >
            <option value="date">Newest First</option>
            <option value="title">By Title</option>
            <option value="category">By Category</option>
          </select>
        </div>
        
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-zinc-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3.5 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-sm placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent transition-all"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-6 px-6">
          <button
            onClick={onManageCategories}
            className="whitespace-nowrap p-2 rounded-full bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-all flex-shrink-0"
          >
            <Settings2 className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-zinc-800 mx-1 flex-shrink-0" />
          <button
            onClick={() => setSelectedCategory(null)}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === null 
                ? 'bg-white text-black' 
                : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            All
          </button>
          {categories.map((cat: string) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat 
                  ? 'bg-white text-black' 
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24 no-scrollbar">
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {isLoading ? (
              [1, 2, 3].map((i) => (
                <div key={`skeleton-${i}`} className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-5 animate-pulse">
                  <div className="flex justify-between items-start mb-3">
                    <div className="h-6 w-32 bg-zinc-800 rounded-lg"></div>
                    <div className="h-5 w-16 bg-zinc-800 rounded-full"></div>
                  </div>
                  <div className="h-4 w-full bg-zinc-800 rounded-lg mb-2"></div>
                  <div className="h-4 w-2/3 bg-zinc-800 rounded-lg mb-4"></div>
                  <div className="flex items-center gap-3 bg-black/50 rounded-xl p-3 border border-zinc-800/30">
                    <div className="w-8 h-8 bg-zinc-800 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-24 bg-zinc-800 rounded"></div>
                      <div className="h-2 w-12 bg-zinc-800 rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              projects.map((project: Project) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                  key={project.id}
                  onClick={() => onSelect(project)}
                  className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-5 cursor-pointer hover:bg-zinc-900/80 transition-colors active:scale-[0.98]"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-lg leading-tight">{project.title}</h3>
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 bg-zinc-800 text-zinc-300 rounded-full">
                      {project.category}
                    </span>
                  </div>
                  {project.tags && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.tags.split(',').map(tag => (
                        <span key={tag} className="text-[9px] px-1.5 py-0.5 bg-zinc-800/50 text-zinc-500 rounded border border-zinc-800">
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-zinc-500 line-clamp-2 mb-4">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="flex items-center gap-3 bg-black/50 rounded-xl p-3 border border-zinc-800/30">
                    <FileArchive className="w-8 h-8 text-zinc-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-300 truncate">{project.file_name}</p>
                      <p className="text-xs text-zinc-600">ZIP Archive</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
            {!isLoading && projects.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-20 text-zinc-600"
              >
                <FileArchive className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No projects found.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-8 right-6 z-20">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.9 }}
          onClick={onAdd}
          className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          <Plus className="w-6 h-6" />
        </motion.button>
      </div>
    </motion.div>
  );
}

function ProjectDetail({ project, onBack, onDelete, onUpdate, existingCategories }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [category, setCategory] = useState(project.category);
  const [tags, setTags] = useState(project.tags || '');
  const [isNewCategory, setIsNewCategory] = useState(false);

  const handleSave = async () => {
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, category, tags })
    });
    onUpdate();
    setIsEditing(false);
  };

  const handleDownload = () => {
    window.location.href = `/api/projects/${project.id}/download`;
  };

  return (
    <motion.div 
      {...slideRight}
      className="absolute inset-0 bg-black z-30 flex flex-col"
    >
      <div className="flex items-center justify-between px-4 pt-12 pb-4 border-b border-zinc-900">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-zinc-900 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex gap-2">
          {isEditing ? (
            <button 
              onClick={handleSave}
              className="px-4 py-1.5 bg-white text-black rounded-full text-sm font-medium transition-opacity"
            >
              Save
            </button>
          ) : (
            <>
              <button 
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-full hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button 
                onClick={onDelete}
                className="p-2 rounded-full hover:bg-red-950/50 text-zinc-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="p-6">
          {isEditing ? (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Title</label>
                <input 
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-transparent border-b border-zinc-800 pb-2 text-lg focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-transparent border-b border-zinc-800 pb-2 text-sm focus:outline-none focus:border-white transition-colors resize-none min-h-[100px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Category</label>
                {isNewCategory ? (
                  <div className="flex items-center gap-2">
                    <input 
                      type="text"
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      placeholder="New category..."
                      className="flex-1 bg-transparent border-b border-zinc-800 pb-2 text-sm focus:outline-none focus:border-white transition-colors"
                      autoFocus
                    />
                    <button onClick={() => { setIsNewCategory(false); setCategory(project.category); }} className="text-xs text-zinc-500 hover:text-white">Cancel</button>
                  </div>
                ) : (
                  <select 
                    value={category}
                    onChange={e => {
                      if (e.target.value === 'NEW') {
                        setIsNewCategory(true);
                        setCategory('');
                      } else {
                        setCategory(e.target.value);
                      }
                    }}
                    className="w-full bg-transparent border-b border-zinc-800 pb-2 text-sm focus:outline-none focus:border-white transition-colors appearance-none"
                  >
                    {existingCategories.map((c: string) => (
                      <option key={c} value={c} className="bg-zinc-900">{c}</option>
                    ))}
                    <option value="NEW" className="bg-zinc-900 text-white font-medium">+ Create New</option>
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Tags (comma separated)</label>
                <input 
                  type="text"
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  placeholder="react, typescript, api..."
                  className="w-full bg-transparent border-b border-zinc-800 pb-2 text-sm focus:outline-none focus:border-white transition-colors"
                />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="px-3 py-1 bg-zinc-900 text-zinc-300 text-xs font-semibold tracking-wider uppercase rounded-full">
                  {project.category}
                </div>
                {project.tags && project.tags.split(',').map((tag: string) => (
                  <div key={tag} className="px-3 py-1 bg-zinc-900/50 border border-zinc-800 text-zinc-500 text-[10px] font-medium rounded-full">
                    #{tag.trim()}
                  </div>
                ))}
              </div>
              <h1 className="text-2xl font-semibold mb-1">{project.title}</h1>
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold mb-6">
                Added on {new Date(project.created_at).toLocaleDateString(undefined, { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
              <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
                {project.description || 'No description provided.'}
              </p>

              <div className="bg-[#0A0A0A] border border-zinc-800/60 rounded-2xl overflow-hidden p-6 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center">
                  <FileArchive className="w-8 h-8 text-zinc-400" />
                </div>
                <div>
                  <p className="font-medium text-zinc-200">{project.file_name}</p>
                  <p className="text-sm text-zinc-500">ZIP Archive</p>
                </div>
                <button 
                  onClick={handleDownload}
                  className="mt-2 flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full font-medium hover:bg-zinc-200 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Source Code
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AddProject({ onBack, botUsername }: any) {
  return (
    <motion.div 
      {...slideUp}
      className="absolute inset-0 bg-zinc-950 z-40 flex flex-col"
    >
      <div className="flex items-center justify-between px-4 pt-12 pb-4 border-b border-zinc-900 bg-black">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-zinc-900 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <h2 className="font-medium">Add Project</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto p-6 no-scrollbar flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
          <Send className="w-10 h-10 text-blue-500 ml-1" />
        </div>
        <h3 className="text-2xl font-semibold mb-3">Upload via Telegram</h3>
        <p className="text-zinc-400 text-sm mb-8 max-w-[280px] leading-relaxed">
          CodeVault uses Telegram to securely receive and store your source code ZIP files.
        </p>
        
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 w-full text-left space-y-4">
          <div className="flex gap-4">
            <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-xs font-bold">1</div>
            <p className="text-sm text-zinc-300">Open Telegram and search for your bot: <strong className="text-white">@{botUsername || 'YourBot'}</strong></p>
          </div>
          <div className="flex gap-4">
            <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-xs font-bold">2</div>
            <p className="text-sm text-zinc-300">Send a <strong className="text-white">.zip file</strong> containing your source code to the bot.</p>
          </div>
          <div className="flex gap-4">
            <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-xs font-bold">3</div>
            <p className="text-sm text-zinc-300">Add a caption to set the project title (optional).</p>
          </div>
          <div className="flex gap-4">
            <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-xs font-bold">4</div>
            <p className="text-sm text-zinc-300">The project will automatically appear here!</p>
          </div>
        </div>

        {botUsername && (
          <a 
            href={`https://t.me/${botUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 px-8 py-3 bg-[#2AABEE] text-white rounded-full font-medium shadow-lg shadow-blue-500/20 hover:bg-[#229ED9] transition-colors"
          >
            Open Telegram
          </a>
        )}
      </div>
    </motion.div>
  );
}

function CategoryManager({ categories, onBack, onUpdate }: any) {
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleRename = async (oldName: string) => {
    if (!editValue || editValue === oldName) {
      setEditingCat(null);
      return;
    }
    await fetch('/api/categories', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oldName, newName: editValue })
    });
    setEditingCat(null);
    onUpdate();
  };

  const handleDelete = async (name: string) => {
    await fetch('/api/categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    setConfirmDelete(null);
    onUpdate();
  };

  return (
    <motion.div 
      {...slideUp}
      className="absolute inset-0 bg-zinc-950 z-40 flex flex-col"
    >
      <div className="flex items-center justify-between px-4 pt-12 pb-4 border-b border-zinc-900 bg-black">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-zinc-900 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h2 className="font-medium">Manage Categories</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
        <div className="space-y-2">
          {categories.length === 0 && (
            <p className="text-center text-zinc-500 mt-10">No categories found.</p>
          )}
          {categories.map((cat: string) => (
            <div key={cat} className="flex flex-col bg-zinc-900/50 border border-zinc-800/50 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4">
                {editingCat === cat ? (
                  <div className="flex-1 flex gap-2 mr-2">
                    <input 
                      type="text"
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      className="flex-1 bg-black border border-zinc-700 rounded-lg px-3 py-1 text-sm focus:outline-none focus:border-white"
                      autoFocus
                      onKeyDown={e => e.key === 'Enter' && handleRename(cat)}
                    />
                    <button onClick={() => handleRename(cat)} className="text-xs bg-white text-black px-3 rounded-lg font-medium">Save</button>
                  </div>
                ) : (
                  <span className="font-medium text-zinc-200">{cat}</span>
                )}
                
                {editingCat !== cat && !confirmDelete && (
                  <div className="flex gap-1">
                    <button 
                      onClick={() => { setEditingCat(cat); setEditValue(cat); }}
                      className="p-2 text-zinc-400 hover:text-white transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setConfirmDelete(cat)}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <AnimatePresence>
                {confirmDelete === cat && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-red-500/10 border-t border-red-500/20 p-4 flex flex-col gap-3"
                  >
                    <p className="text-xs text-red-400 font-medium">Delete this category? Projects will be moved to "Uncategorized".</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleDelete(cat)}
                        className="flex-1 py-2 bg-red-500 text-white text-xs font-bold rounded-lg"
                      >
                        Yes, Delete
                      </button>
                      <button 
                        onClick={() => setConfirmDelete(null)}
                        className="flex-1 py-2 bg-zinc-800 text-white text-xs font-bold rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [botUsername, setBotUsername] = useState('');
  const [hasBot, setHasBot] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProjects = async (isInitial = false) => {
    if (isInitial) setIsLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      if (Array.isArray(data)) {
        setProjects(data);
      }
    } catch (e) {
      console.error('Failed to fetch projects', e);
    } finally {
      if (isInitial) setIsLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (!res.ok) throw new Error('Failed to fetch config');
      const data = await res.json();
      setHasBot(data.hasBot);
      setBotUsername(data.botUsername);
    } catch (e) {
      console.error('Failed to fetch config', e);
    }
  };

  useEffect(() => {
    fetchConfig();
    fetchProjects(true);
    const interval = setInterval(() => fetchProjects(false), 5000);
    return () => clearInterval(interval);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'category'>('date');
  
  const [view, setView] = useState<'list' | 'detail' | 'add' | 'categories'>('list');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(projects.map(p => p.category));
    return Array.from(cats).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const filtered = projects.filter(p => {
      const search = searchQuery.toLowerCase();
      const matchesSearch = p.title.toLowerCase().includes(search) || 
                            (p.description && p.description.toLowerCase().includes(search)) ||
                            p.category.toLowerCase().includes(search) ||
                            (p.tags && p.tags.toLowerCase().includes(search));
      const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      return b.created_at - a.created_at; // Default to newest first
    });
  }, [projects, searchQuery, selectedCategory, sortBy]);

  const handleDeleteProject = async (id: string) => {
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    fetchProjects();
    setView('list');
  };

  if (!hasBot) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center font-sans p-6">
        <div className="max-w-md w-full bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center">
          <Settings2 className="w-12 h-12 mx-auto mb-4 text-zinc-400" />
          <h2 className="text-2xl font-semibold mb-2">Setup Required</h2>
          <p className="text-zinc-400 text-sm mb-6">
            Please add your <code className="bg-black px-1.5 py-0.5 rounded">TELEGRAM_BOT_TOKEN</code> to the AI Studio Secrets panel to enable ZIP file uploads.
          </p>
          <p className="text-xs text-zinc-500">
            You can get a token by talking to @BotFather on Telegram.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex justify-center overflow-hidden font-sans">
      <div className="w-full max-w-md h-[100dvh] relative bg-black shadow-2xl overflow-hidden flex flex-col sm:border-x sm:border-zinc-900">
        <ProjectList 
          projects={filteredProjects}
          categories={categories}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onSelect={(p: Project) => { setSelectedProject(p); setView('detail'); }}
          onAdd={() => setView('add')}
          onManageCategories={() => setView('categories')}
          isLoading={isLoading}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />
        <AnimatePresence>
          {view === 'detail' && selectedProject && (
            <ProjectDetail 
              key="detail"
              project={selectedProject}
              onBack={() => setView('list')}
              onDelete={() => handleDeleteProject(selectedProject.id)}
              onUpdate={() => {
                fetchProjects();
                const updated = projects.find(p => p.id === selectedProject.id);
                if (updated) setSelectedProject(updated);
              }}
              existingCategories={categories}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {view === 'add' && (
            <AddProject 
              key="add"
              onBack={() => setView('list')}
              botUsername={botUsername}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {view === 'categories' && (
            <CategoryManager 
              key="categories"
              categories={categories}
              onBack={() => setView('list')}
              onUpdate={fetchProjects}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

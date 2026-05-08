import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings2, Image as ImageIcon, ArrowUp, Loader2, Sparkles, LogIn, Lock, ChevronDown, Maximize2, Edit2, X, CheckSquare, Download, Check } from 'lucide-react';

interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  timestamp: Date;
  name: string;
}

function VideoCard({ 
  video, 
  onDelete, 
  onEnlarge, 
  onUpdateName,
  onReuse,
  isLatest,
  isSelectionMode,
  isSelected,
  onToggleSelect
}: { 
  video: GeneratedVideo, 
  onDelete: () => void, 
  onEnlarge: () => void, 
  onUpdateName: (name: string) => void,
  onReuse: () => void,
  isLatest: boolean,
  isSelectionMode?: boolean,
  isSelected?: boolean,
  onToggleSelect?: () => void
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(video.name);

  const handleSave = () => {
    if (editName.trim()) {
      onUpdateName(editName.trim());
    } else {
      setEditName(video.name); // revert if empty
    }
    setIsEditing(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`bg-claude-surface border rounded-[1.5rem] p-5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col gap-4 overflow-hidden transition-all ${isSelected ? 'border-[#D27E5D] ring-1 ring-[#D27E5D]' : 'border-claude-border'} ${isSelectionMode ? 'cursor-pointer hover:border-[#D27E5D]/50' : ''}`}
      onClick={() => {
        if (isSelectionMode && onToggleSelect) onToggleSelect();
      }}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between group/title min-h-[28px]">
          {isEditing ? (
            <div className="flex items-center gap-2 w-full" onClick={e => e.stopPropagation()}>
              <input
                autoFocus
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                className="w-full bg-transparent border-b border-claude-muted focus:border-claude-text focus:outline-none text-[0.95rem] text-claude-text font-medium px-1 py-0.5"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2 max-w-full">
              {isSelectionMode && (
                <div className="shrink-0 mr-1">
                  {isSelected ? (
                    <div className="bg-[#D27E5D] text-white rounded p-0.5 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="border-[1.5px] border-claude-muted rounded w-[18px] h-[18px]" />
                  )}
                </div>
              )}
              <h3 
                 className="font-medium text-claude-text text-[0.95rem] cursor-pointer truncate"
                 onDoubleClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
              >{video.name}</h3>
              <button 
                 onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
                 className="opacity-0 group-hover/title:opacity-100 text-claude-muted hover:text-claude-text transition-all p-1 shrink-0"
                 title="编辑名称"
              >
                 <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
        
        <p className="text-[0.85rem] text-claude-muted leading-relaxed line-clamp-2" title={video.prompt}>"{video.prompt}"</p>
        
        <div className="flex items-center justify-between pt-1" onClick={e => e.stopPropagation()}>
          <span className="text-xs text-claude-muted">{video.timestamp.toLocaleTimeString()}</span>
          <div className="flex items-center gap-3 xl:gap-4">
            <button
               onClick={(e) => { e.stopPropagation(); onReuse(); }}
               className="text-xs font-medium text-claude-text hover:text-[#D27E5D] transition-colors"
               title="复用该提示词"
            >
               复用
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="text-xs font-medium text-claude-muted hover:text-red-500 transition-colors"
            >
              删除
            </button>
            <a 
              href={video.url} 
              target="_blank" 
              rel="noreferrer"
              onClick={e => e.stopPropagation()}
              className="text-xs font-medium text-[#D27E5D] hover:underline"
            >
              在新标签页打开
            </a>
          </div>
        </div>
      </div>
      
      <div className="w-full rounded-[1rem] overflow-hidden bg-[#1C1B18] border border-[#F2F0E9] relative aspect-[9/16] flex items-center justify-center shadow-inner group/video" onClick={e => e.stopPropagation()}>
        <video 
          src={video.url} 
          controls 
          className="w-full h-full object-contain"
          autoPlay={isLatest}
          loop
        />
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/video:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
           <button 
             onClick={(e) => { e.stopPropagation(); onEnlarge(); }}
             className="pointer-events-auto bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full p-4 transition-all"
             title="放大观看"
           >
             <Maximize2 className="w-6 h-6" />
           </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  // Local state for frontend mock without real backend
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [image, setImage] = useState('');
  const [prompt, setPrompt] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [videos, setVideos] = useState<GeneratedVideo[]>([]);
  const [enlargedVideo, setEnlargedVideo] = useState<GeneratedVideo | null>(null);

  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedVideoIds, setSelectedVideoIds] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelectedVideoIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedVideoIds.size === videos.length) {
      setSelectedVideoIds(new Set());
    } else {
      setSelectedVideoIds(new Set(videos.map(v => v.id)));
    }
  };

  const handleDownloadSelected = () => {
    if (selectedVideoIds.size === 0) return;
    
    // Simulate downloading by creating anchor elements
    const selectedVideos = videos.filter(v => selectedVideoIds.has(v.id));
    selectedVideos.forEach((v, index) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = v.url;
        a.download = `${v.name || 'video'}.mp4`;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, index * 300); // Stagger downloads slightly to prevent browser blocking
    });
    
    setIsSelectionMode(false);
    setSelectedVideoIds(new Set());
  };

  const handleUpdateVideoName = (id: string, newName: string) => {
    setVideos(prev => prev.map(v => (v.id === id ? { ...v, name: newName || '未命名视频' } : v)));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;

    setIsLoggingIn(true);
    setLoginError('');
    
    // Simulate network delay for pure frontend mock
    setTimeout(() => {
      if (username === '1' && password === '1') {
        setIsLoggedIn(true);
      } else {
        setLoginError('账号或密码错误');
      }
      setIsLoggingIn(false);
    }, 800);
  };

  const handleGenerate = () => {
    setErrorMsg('');
    if (!image.trim()) {
      setErrorMsg('请上传参考图像');
      return;
    }
    if (!prompt.trim()) {
      setErrorMsg('视频提示词不能为空');
      return;
    }

    setIsGenerating(true);
    
    // Simulate generation for frontend UI
    setTimeout(() => {
      setIsGenerating(false);
      const newVideo = {
        id: Math.random().toString(36).substring(7),
        url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        prompt: prompt,
        timestamp: new Date(),
        name: prompt ? prompt.substring(0, 10).trim() + (prompt.length > 10 ? '...' : '') : '未命名视频'
      };
      setVideos(prev => [{...newVideo, name: newVideo.name !== '未命名视频' ? newVideo.name : `视频 ${prev.length + 1}`}, ...prev]);
      setPrompt(''); /* Clear prompt after generation */
    }, 2000);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 selection:bg-[#EAE8E0]">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-claude-surface border border-claude-border rounded-[1.5rem] p-8 w-full max-w-sm shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
        >
          <div className="flex flex-col items-center gap-3 mb-8">
            <Lock className="w-8 h-8 text-[#D27E5D] stroke-[1.5]" />
            <h1 className="text-xl font-serif text-claude-text">登录到视频生成助手</h1>
          </div>
          
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2 relative">
              <label className="text-[0.875rem] font-medium text-claude-text">账号</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="请输入账号..."
                className="w-full bg-[#FAF9F5] border border-claude-border rounded-xl px-4 py-3 text-[0.95rem] text-claude-text focus:outline-none focus:border-[#C4C1B6] focus:bg-white transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2 relative">
              <label className="text-[0.875rem] font-medium text-claude-text">访问密码</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码..."
                className="w-full bg-[#FAF9F5] border border-claude-border rounded-xl px-4 py-3 text-[0.95rem] text-claude-text focus:outline-none focus:border-[#C4C1B6] focus:bg-white transition-colors"
              />
            </div>
            
            {loginError && <p className="text-[#D27E5D] text-sm">{loginError}</p>}

            <button
              type="submit"
              disabled={isLoggingIn || !username.trim() || !password.trim()}
              className="bg-claude-button hover:bg-claude-button-hover text-white rounded-[1rem] px-4 py-3 mt-2 flex items-center justify-center gap-2 transition-all font-medium disabled:opacity-70"
            >
              {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
              {isLoggingIn ? '登录中...' : '登录'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#EAE8E0] bg-claude-bg">
      {/* Top Navbar */}
      <header className="w-full flex items-center justify-between px-6 py-4 lg:px-8 border-b border-claude-border/50 sticky top-0 z-50 bg-claude-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center text-[#D27E5D]">
            <Sparkles className="w-[1.125rem] h-[1.125rem] stroke-[2]" />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-[1.05rem] font-serif text-claude-text tracking-wide leading-tight">
              视频生成助手
            </h1>
            <p className="text-claude-muted text-[0.7rem] leading-tight mt-0.5">
              基于 Sora 模型的视频生成
            </p>
          </div>
        </div>
        
        <button 
           onClick={() => { setIsLoggedIn(false); setUsername(''); setPassword(''); }}
           className="text-claude-muted hover:text-claude-text transition-colors text-[0.875rem] font-medium"
        >
           退出登录
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full flex flex-col"
        >
          <div className="flex flex-col lg:flex-row gap-8 w-full items-start">
            {/* Left Panel: Controls & Input */}
            <section className="flex-none flex flex-col gap-6 w-full lg:w-[40%] xl:max-w-2xl shrink-0 lg:sticky lg:top-24">
          {/* Prompt Area (Claude Style Main Input) */}
          <div className="relative flex flex-col bg-claude-surface border border-claude-border rounded-[1.75rem] shadow-[0_4px_16px_rgba(0,0,0,0.03)] focus-within:shadow-[0_8px_32px_rgba(0,0,0,0.06)] transition-all duration-300 lg:h-[calc(100vh-130px)]">
            <div className="p-4 flex flex-col gap-3 flex-1 overflow-hidden">
              {/* Image Input as an attachment pill */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2.5 bg-[#FAF9F5] rounded-[0.85rem] px-3 py-2 border border-transparent focus-within:border-claude-border transition-colors group">
                  <ImageIcon className="w-[1.125rem] h-[1.125rem] text-claude-muted group-focus-within:text-claude-text transition-colors" />
                  <input
                    type="text"
                    value={image}
                    onChange={e => setImage(e.target.value)}
                    placeholder="参考图像 (支持 URL / Base64)，可留空..."
                    className="flex-1 bg-transparent border-none focus:outline-none text-[0.925rem] placeholder:text-[#A8A49C] text-claude-text"
                  />
                </div>
                <div className="px-1 text-[0.75rem] text-claude-muted">
                  注意：只支持输入比例为 <span className="text-[#D27E5D] font-medium">9:16</span> 的参考图像
                </div>
              </div>

              {/* Main Prompt Textarea */}
              <div className="flex-1 relative px-1 min-h-[240px]">
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="您今天想生成什么视频？"
                  className="w-full h-full resize-none bg-transparent focus:outline-none text-[1.05rem] leading-relaxed text-claude-text placeholder:text-[#A8A49C]"
                />
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex items-center justify-end px-4 py-3 bg-[#FCFCFA] border-t border-[#F2F0E9] rounded-b-[1.75rem]">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="bg-claude-button hover:bg-claude-button-hover text-white rounded-[1rem] px-4 py-2 flex items-center justify-center gap-2 transition-all font-medium disabled:opacity-70"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-[1.125rem] h-[1.125rem] animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    开始生成
                    <ArrowUp className="w-[1.125rem] h-[1.125rem]" />
                  </>
                )}
              </button>
            </div>

            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="w-full bg-[#FCF8F5] text-[#D27E5D] text-sm px-5 py-3 border-t border-[#F0EBE1] rounded-b-[1.75rem]"
                >
                  {errorMsg}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
        
        {/* Generated Videos Queue */}
        <section className="flex-1 flex flex-col gap-6 w-full lg:sticky lg:top-24 mt-4 lg:mt-0 max-w-2xl lg:max-w-none mx-auto lg:mx-0">
          <div className="flex items-center justify-between mb-1 px-1">
             <div className="flex items-center gap-3">
               <h2 className="text-[1.05rem] font-serif text-claude-text font-medium tracking-wide">生成队列</h2>
               <span className="text-[0.8rem] text-claude-muted bg-[#EAE8E0] px-3 py-1 rounded-full">{videos.length} 个结果</span>
             </div>
             
             {videos.length > 0 && (
               <div className="flex items-center gap-2">
                 {isSelectionMode ? (
                   <>
                     <button
                       onClick={handleSelectAll}
                       className="text-xs font-medium text-claude-text hover:text-claude-text/80 px-2 py-1 transition-colors"
                     >
                       {selectedVideoIds.size === videos.length ? '取消全选' : '全选'}
                     </button>
                     <button
                       onClick={() => { setIsSelectionMode(false); setSelectedVideoIds(new Set()); }}
                       className="text-xs font-medium text-claude-muted hover:text-claude-text px-2 py-1 transition-colors"
                     >
                       取消
                     </button>
                     <button
                       onClick={handleDownloadSelected}
                       disabled={selectedVideoIds.size === 0}
                       className="bg-[#D27E5D] hover:bg-[#C26B4A] disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors"
                     >
                       <Download className="w-3.5 h-3.5" />
                       下载 ({selectedVideoIds.size})
                     </button>
                   </>
                 ) : (
                   <button
                     onClick={() => setIsSelectionMode(true)}
                     className="text-xs font-medium text-claude-muted hover:text-claude-text px-2 py-1 transition-colors flex items-center gap-1.5"
                   >
                     <CheckSquare className="w-4 h-4" />
                     批量选择
                   </button>
                 )}
               </div>
             )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5 overflow-y-auto pr-2 pb-10" style={{ maxHeight: 'calc(100vh - 130px)' }}>
             <AnimatePresence>
               {videos.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="col-span-full flex flex-col items-center justify-center py-20 text-center border border-dashed border-claude-border rounded-[1.5rem] bg-[#FAF9F5]/50"
                  >
                    <p className="text-claude-muted text-[0.95rem]">尚未生成任何视频</p>
                    <p className="text-[#A8A49C] text-sm mt-1">在左侧输入提示词开始生成</p>
                  </motion.div>
               )}
               {videos.map(video => (
                 <VideoCard
                   key={video.id}
                   video={video}
                   isLatest={videos[0]?.id === video.id}
                   onDelete={() => setVideos(prev => prev.filter(v => v.id !== video.id))}
                   onUpdateName={(name) => handleUpdateVideoName(video.id, name)}
                   onEnlarge={() => setEnlargedVideo(video)}
                   onReuse={() => setPrompt(video.prompt)}
                   isSelectionMode={isSelectionMode}
                   isSelected={selectedVideoIds.has(video.id)}
                   onToggleSelect={() => toggleSelect(video.id)}
                 />
               ))}
             </AnimatePresence>
          </div>
        </section>
      </div>

      </motion.div>
      </main>

      {/* Enlarge Video Modal */}
      <AnimatePresence>
        {enlargedVideo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-auto p-4 sm:p-8">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
               onClick={() => setEnlargedVideo(null)}
            />
            <motion.div
               initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
               className="relative z-10 w-full max-w-[480px] aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10"
            >
               <button onClick={() => setEnlargedVideo(null)} className="absolute top-4 right-4 z-20 text-white/70 hover:text-white bg-black/40 hover:bg-black/60 rounded-full p-2.5 transition-colors">
                 <X size={20} />
               </button>
               <video src={enlargedVideo.url} controls autoPlay loop className="w-full h-full object-contain" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

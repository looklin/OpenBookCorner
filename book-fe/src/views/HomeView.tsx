import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../lib/store';
import { BookOpen, ArrowRight, LayoutDashboard, AppWindow, Loader2, RotateCcw, Play, Pause, Square } from 'lucide-react';
import RandomDrawModal from '../components/RandomDrawModal';
import BorrowModal from '../components/BorrowModal';
import ReturnModal from '../components/ReturnModal';
import { Book } from '../lib/data';
import bookAiIcon from '../assert/book-ai-line.svg';

export default function HomeView({ onBookSelect }: { onBookSelect?: (id: string) => void }) {
  const { books, banner, searchQuery, loading, error } = useAppStore();
  const [viewMode, setViewMode] = useState<'waterfall' | 'carousel'>('waterfall');
  const [isRandomModalOpen, setIsRandomModalOpen] = useState(false);
  const [selectedBookToBorrow, setSelectedBookToBorrow] = useState<Book | null>(null);
  const [selectedBookToReturn, setSelectedBookToReturn] = useState<Book | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // 监听视频是否被浏览器自动阻止播放
  useEffect(() => {
    if (banner?.mediaType === 'video' && videoRef.current) {
      // 移动端 Safari 等浏览器经常需要确保 muted 才能触发自动加载和播放
      videoRef.current.muted = true;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsVideoPlaying(true))
          .catch((error) => {
            console.error('Video auto-play prevented:', error);
            setIsVideoPlaying(false);
          });
      }
    }
  }, [banner]);

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      } else {
        // 用户主动点击播放时，确保继续保持静音
        videoRef.current.muted = true;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsVideoPlaying(true))
            .catch((error) => {
              console.error('Video play prevented on click:', error);
              setIsVideoPlaying(false);
            });
        }
      }
    }
  };

  const handleRandomDraw = () => {
    setIsRandomModalOpen(true);
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // 加载状态
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="animate-spin text-duo-blue" size={48} />
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-on-surface-variant font-bold">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-duo btn-duo-blue">
          重新加载
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      {banner && (
        <section className="relative h-[400px] md:h-[500px] w-full shadow-sm group overflow-hidden">
        {banner.mediaType === 'video' ? (
          <>
            <video 
              ref={videoRef}
              src={banner.mediaUrl}
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
            />
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none md:hidden">
                <button 
                  onClick={toggleVideoPlay}
                  className="bg-black/50 text-white rounded-full w-16 h-16 flex items-center justify-center backdrop-blur-md border-2 border-white/30 pointer-events-auto hover:bg-black/60 transition-colors"
                >
                  <Play className="ml-1" size={32} />
                </button>
              </div>
            )}
            {isVideoPlaying && (
               <button 
                 onClick={toggleVideoPlay}
                 className="absolute top-24 right-4 z-10 bg-black/30 text-white/70 rounded-full w-10 h-10 flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity md:hidden"
               >
                 <Pause size={20} />
               </button>
            )}
          </>
        ) : (
          <img
              src={banner.mediaUrl}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="absolute bottom-4 left-0 right-0 md:bottom-6">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="inline-block bg-surface/50 backdrop-blur-md border border-outline/50 rounded-xl p-4 max-w-lg transform hover:scale-[1.02] hover:bg-surface/90 transition-all duration-300 shadow-sm opacity-80 hover:opacity-100 group/card">
                <p className="font-bold text-[10px] uppercase tracking-widest text-duo-blue group-hover/card:text-duo-blue mb-1 transition-colors">
                  由 {banner.uploaderName} 分享
                </p>
                <h1 className="text-lg md:text-xl font-extrabold text-on-surface group-hover/card:text-on-surface mb-2 leading-tight text-balance transition-colors">
                  "{banner.message}"
                </h1>
                {/* <div className="flex items-center gap-1.5 text-on-surface-variant group-hover/card:text-on-surface-variant font-bold text-xs transition-colors">
                  <BookOpen size={14} />
                  <span>主题：{banner.theme}</span>
                </div> */}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto mt-12 space-y-12">
        <section>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold text-on-surface">所有图书</h2>
            <p className="font-bold text-sm text-on-surface-variant">探索知识宝库</p>
          </div>
          <div className="flex items-center gap-2 bg-surface-container p-1.5 rounded-2xl border-2 border-outline">
            <button
              onClick={() => setViewMode('waterfall')}
              className={`p-2 rounded-xl transition-colors ${viewMode === 'waterfall' ? 'bg-white shadow-sm border-2 border-outline text-duo-blue' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              <LayoutDashboard size={20} />
            </button>
            <button
              onClick={() => setViewMode('carousel')}
              className={`p-2 rounded-xl transition-colors ${viewMode === 'carousel' ? 'bg-white shadow-sm border-2 border-outline text-duo-blue' : 'text-on-surface-variant hover:text-on-surface'}`}
              title="卡片视图"
            >
              {/* chevrons-left-right */}
              {/* <AppWindow size={20} />  */}
              <Square size={20} />
            </button>
          </div>
        </div>

        {filteredBooks.length === 0 ? (
          <div className="text-center py-20 text-on-surface-variant font-bold text-lg">
            没有找到匹配的图书
          </div>
        ) : viewMode === 'waterfall' ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredBooks.map(book => (
              <BookCard 
                key={book.id} 
                book={book} 
                onBorrow={() => setSelectedBookToBorrow(book)} 
                onReturn={() => setSelectedBookToReturn(book)}
                onClick={() => onBookSelect?.(book.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-full max-w-sm">
              <BookCard 
                book={filteredBooks[currentIndex % filteredBooks.length]} 
                onBorrow={() => setSelectedBookToBorrow(filteredBooks[currentIndex % filteredBooks.length])} 
                onReturn={() => setSelectedBookToReturn(filteredBooks[currentIndex % filteredBooks.length])}
                onClick={() => onBookSelect?.(filteredBooks[currentIndex % filteredBooks.length].id)}
              />
            </div>
            <div className="flex items-center gap-6 mt-8">
              <button
                onClick={() => setCurrentIndex(prev => (prev > 0 ? prev - 1 : filteredBooks.length - 1))}
                className="btn-duo btn-duo-outline px-6 py-3"
              >
                上一本
              </button>
              <span className="font-bold text-lg text-on-surface-variant">{(currentIndex % filteredBooks.length) + 1} / {filteredBooks.length}</span>
              <button
                onClick={() => setCurrentIndex(prev => (prev < filteredBooks.length - 1 ? prev + 1 : 0))}
                className="btn-duo btn-duo-outline px-6 py-3"
              >
                下一本
              </button>
            </div>
          </div>
        )}
      </section>
      </div>

      <div className="fixed bottom-8 right-8 z-40">
        <button
          onClick={handleRandomDraw}
          className="btn-duo btn-duo-blue w-16 h-16 !rounded-full shadow-lg group relative flex items-center justify-center"
          title="随机抽卡"
        >
          <img
            src={bookAiIcon}
            alt="AI Book"
            className="w-8 h-8 group-hover:scale-110 group-hover:-rotate-12 transition-transform"
          />
        </button>
      </div>

      <RandomDrawModal
        isOpen={isRandomModalOpen}
        onClose={() => setIsRandomModalOpen(false)}
        onBorrow={(book) => {
          setIsRandomModalOpen(false);
          setSelectedBookToBorrow(book);
        }}
      />

      <BorrowModal
        book={selectedBookToBorrow}
        isOpen={!!selectedBookToBorrow}
        onClose={() => setSelectedBookToBorrow(null)}
      />

      <ReturnModal
        book={selectedBookToReturn}
        isOpen={!!selectedBookToReturn}
        onClose={() => setSelectedBookToReturn(null)}
      />
    </div>
  );
}

const BookCard: React.FC<{ book: Book, onBorrow: () => void, onReturn: () => void, onClick?: () => void }> = ({ book, onBorrow, onReturn, onClick }) => {
  return (
    <div className="card-duo group break-inside-avoid flex flex-col cursor-pointer" onClick={onClick}>
      <div className="relative aspect-[3/4] overflow-hidden border-b-2 border-outline">
        <img src={book.cover} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {book.status === 'borrowed' && (
          <div className="absolute inset-0 bg-black/10 flex items-center justify-center backdrop-blur-sm">
            <span className="bg-surface/80 backdrop-blur-md text-on-surface px-4 py-2 rounded-xl font-bold text-sm uppercase tracking-wider border border-outline shadow-sm">已借出</span>
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-grow bg-surface">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-extrabold text-xl text-on-surface leading-snug">{book.title}</h3>
        </div>
        <p className="text-on-surface-variant text-sm font-bold leading-relaxed line-clamp-3 mb-4 flex-grow">
          {book.description}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {book.tags.map(tag => (
            <span key={tag} className="text-xs font-bold uppercase tracking-wider bg-surface-container border-2 border-outline px-2 py-1 rounded-lg text-on-surface-variant">
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between pt-4 border-t-2 border-outline mt-auto">
          <span className="text-sm font-bold text-outline-variant">作者 {book.author}</span>
          {book.status === 'available' ? (
            <button
              onClick={(e) => { e.stopPropagation(); onBorrow(); }}
              className="btn-duo btn-duo-green px-4 py-2 text-sm"
            >
              借阅
            </button>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); onReturn(); }}
              className="btn-duo btn-duo-outline px-4 py-2 text-sm flex items-center gap-1"
            >
              <RotateCcw size={14} />
              归还
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
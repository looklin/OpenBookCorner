import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '../lib/store';
import { Book } from '../lib/data';
import { fetchRandomBook } from '../lib/api';
import { X, Sparkles, RefreshCw, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function RandomDrawModal({ isOpen, onClose, onBorrow }: { isOpen: boolean, onClose: () => void, onBorrow: (book: Book) => void }) {
  const { books } = useAppStore();
  const [drawnBook, setDrawnBook] = useState<Book | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const draw = useCallback(async () => {
    setIsDrawing(true);
    setDrawnBook(null);
    try {
      // 从API获取随机图书
      const randomBook = await fetchRandomBook();
      setDrawnBook(randomBook);
    } catch (err) {
      // 如果API失败，从本地图书中选择
      const availableBooks = books.filter(b => b.status === 'available');
      if (availableBooks.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableBooks.length);
        setDrawnBook(availableBooks[randomIndex]);
      }
    } finally {
      setIsDrawing(false);
    }
  }, [books]);

  useEffect(() => {
    if (isOpen) {
      draw();
    } else {
      setDrawnBook(null);
    }
  }, [isOpen, draw]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg bg-surface rounded-3xl p-6 md:p-8 border-4 border-outline shadow-2xl flex flex-col items-center text-center max-h-[90vh] overflow-y-auto"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-outline-variant hover:text-on-surface transition-colors p-2 bg-surface-container rounded-full border-2 border-outline">
          <X size={20} />
        </button>

        <span className="font-bold text-xs uppercase tracking-widest text-duo-blue mb-2">随机推荐</span>
        <h2 className="text-3xl font-extrabold text-on-surface mb-6">抽取结果</h2>

        <div className="relative w-full max-w-[240px] aspect-[3/4] mb-8 perspective-1000 mx-auto">
          <AnimatePresence mode="wait">
            {isDrawing ? (
              <motion.div
                key="drawing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-surface-container rounded-2xl border-4 border-outline"
              >
                <Loader2 className="animate-spin text-duo-blue" size={48} />
              </motion.div>
            ) : drawnBook ? (
              <motion.div
                key="result"
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                className="w-full h-full rounded-2xl overflow-hidden border-4 border-outline relative shadow-sm"
              >
                <img src={drawnBook.cover} alt={drawnBook.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-left text-white">
                  <h3 className="text-xl font-extrabold mb-1 leading-tight">{drawnBook.title}</h3>
                  <p className="text-sm font-bold text-white/80 mb-2">{drawnBook.author}</p>
                  <div className="flex flex-wrap gap-1">
                    {drawnBook.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded-lg backdrop-blur-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-on-surface-variant font-bold border-4 border-outline rounded-2xl border-dashed">
                暂无可用图书
              </div>
            )}
          </AnimatePresence>

          {!isDrawing && drawnBook && (
            <>
              <Sparkles className="absolute -top-6 -right-6 text-duo-yellow animate-pulse" size={40} />
              <Sparkles className="absolute -bottom-4 -left-8 text-duo-yellow/70 animate-pulse delay-700" size={32} />
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button
            disabled={isDrawing || !drawnBook}
            onClick={() => drawnBook && onBorrow(drawnBook)}
            className="btn-duo btn-duo-green px-8 py-4 text-lg w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            立即借阅
          </button>
          <button
            disabled={isDrawing}
            onClick={draw}
            className="btn-duo btn-duo-outline px-8 py-4 text-lg w-full sm:w-auto disabled:opacity-50"
          >
            <RefreshCw size={20} className={`mr-2 ${isDrawing ? 'animate-spin' : ''}`} />
            再抽一次
          </button>
        </div>
      </motion.div>
    </div>
  );
}
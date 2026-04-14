import React, { useState } from 'react';
import { Book } from '../lib/data';
import { useAppStore } from '../lib/store';
import { X, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ReturnModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ReturnModal({ book, isOpen, onClose }: ReturnModalProps) {
  const { returnBook } = useAppStore();
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !book) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await returnBook(book.id, review || undefined);
      setReview('');
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : '归还失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md bg-surface rounded-3xl p-8 border-4 border-outline shadow-2xl"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-outline-variant hover:text-on-surface transition-colors p-2 bg-surface-container rounded-full border-2 border-outline">
          <X size={20} />
        </button>

        <h3 className="text-2xl font-extrabold mb-2 text-on-surface">归还图书</h3>
        <p className="text-sm font-bold text-on-surface-variant mb-6">
          您正在归还《<span className="font-extrabold text-duo-blue">{book.title}</span>》。请留下您的读书心得，与大家分享阅读感悟。
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">
              读书心得（可选）
            </label>
            <textarea
              value={review}
              onChange={e => setReview(e.target.value)}
              className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold focus:border-duo-blue focus:bg-white transition-all outline-none resize-none h-32 placeholder:text-outline-variant"
              placeholder="分享您的阅读感悟、推荐理由或读后感想...（至少10个字才会保存）"
            />
            <p className="text-xs text-on-surface-variant ml-2">
              {review.length > 0 && review.length < 10 && '还需输入10个字以上才能保存心得'}
              {review.length >= 10 && `已输入 ${review.length} 字`}
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-duo btn-duo-green py-4 text-lg disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : '确认归还'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-duo btn-duo-outline py-4 text-lg"
            >
              取消
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
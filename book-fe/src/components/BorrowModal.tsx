import React, { useState } from 'react';
import { Book } from '../lib/data';
import { useAppStore } from '../lib/store';
import { X, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function BorrowModal({ book, isOpen, onClose }: { book: Book | null, isOpen: boolean, onClose: () => void }) {
  const { borrowBook } = useAppStore();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !book) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name && contact) {
      setLoading(true);
      try {
        await borrowBook(book.id, name, contact);
        setName('');
        setContact('');
        onClose();
      } catch (err) {
        alert(err instanceof Error ? err.message : '借阅失败');
      } finally {
        setLoading(false);
      }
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

        <h3 className="text-2xl font-extrabold mb-2 text-on-surface">借阅登记</h3>
        <p className="text-sm font-bold text-on-surface-variant mb-6">
          您正在借阅《<span className="font-extrabold text-duo-blue">{book.title}</span>》。请留下您的联系方式，借阅记录将对所有人可见。
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">姓名</label>
            <input
              required
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold focus:border-duo-blue focus:bg-white transition-all outline-none placeholder:text-outline-variant"
              placeholder="您的称呼"
            />
          </div>
          <div className="space-y-2">
            <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">联系方式</label>
            <input
              required
              type="text"
              value={contact}
              onChange={e => setContact(e.target.value)}
              className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold focus:border-duo-blue focus:bg-white transition-all outline-none placeholder:text-outline-variant"
              placeholder="手机号或其他联系方式"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-duo btn-duo-green py-4 text-lg mt-4 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : '确认借阅'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
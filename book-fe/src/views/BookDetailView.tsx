import React, { useEffect, useState, useCallback } from 'react';
import { Book } from '../lib/data';
import { fetchBook } from '../lib/api';
import { ArrowLeft, BookOpen, Clock, User, Quote, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import BorrowModal from '../components/BorrowModal';
import ReturnModal from '../components/ReturnModal';

export default function BookDetailView({ bookId, onBack }: { bookId: string, onBack: () => void }) {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBookToBorrow, setSelectedBookToBorrow] = useState<Book | null>(null);
  const [selectedBookToReturn, setSelectedBookToReturn] = useState<Book | null>(null);

  const loadBook = useCallback(() => {
    fetchBook(bookId)
      .then(data => {
        setBook(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [bookId]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-duo-blue"></div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="text-center py-20 text-on-surface-variant">
        <p className="font-bold">{error || '图书不存在'}</p>
        <button onClick={onBack} className="mt-4 text-duo-blue hover:underline">返回</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-on-surface-variant hover:text-duo-blue font-bold mb-8 transition-colors"
      >
        <ArrowLeft size={20} />
        返回图书列表
      </button>

      <div className="bg-surface rounded-3xl p-6 md:p-10 border-4 border-outline shadow-sm flex flex-col md:flex-row gap-8 md:gap-12">
        <div className="w-full md:w-1/3 shrink-0">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden border-4 border-outline shadow-md relative">
            <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
            {book.status === 'borrowed' && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                <span className="bg-surface/80 backdrop-blur-md text-on-surface px-4 py-2 rounded-xl font-bold text-sm uppercase tracking-wider border border-outline shadow-sm">已借出</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col flex-grow">
          <div className="flex flex-wrap gap-2 mb-4">
            {book.tags.map(tag => (
              <span key={tag} className="text-xs font-bold uppercase tracking-wider bg-surface-container border-2 border-outline px-3 py-1.5 rounded-xl text-on-surface-variant">
                {tag}
              </span>
            ))}
          </div>
          
          <h1 className="text-3xl md:text-5xl font-extrabold text-on-surface mb-2">{book.title}</h1>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <p className="text-lg font-bold text-outline-variant">作者：{book.author}</p>
            {book.status === 'available' ? (
              <button
                onClick={() => setSelectedBookToBorrow(book)}
                className="btn-duo btn-duo-green px-6 py-2.5 text-base"
              >
                借阅图书
              </button>
            ) : (
              <button
                onClick={() => setSelectedBookToReturn(book)}
                className="btn-duo btn-duo-outline px-6 py-2.5 text-base flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                归还图书
              </button>
            )}
          </div>
          
          <div className="bg-surface-container rounded-2xl p-6 border-2 border-outline mb-8">
            <h3 className="font-extrabold text-lg flex items-center gap-2 mb-3 text-on-surface">
              <BookOpen size={20} className="text-duo-blue" />
              图书简介
            </h3>
            <p className="text-on-surface-variant font-bold leading-relaxed whitespace-pre-wrap">
              {book.description || '暂无简介'}
            </p>
          </div>

          {book.borrower && (
            <div className="bg-surface-container rounded-2xl p-6 border-2 border-outline mb-8">
              <h3 className="font-extrabold text-lg flex items-center gap-2 mb-4 text-on-surface">
                <Clock size={20} className="text-duo-yellow" />
                当前借阅状态
              </h3>
              <div className="space-y-2 text-on-surface-variant font-bold">
                <p>
                  借阅人：<span className="text-on-surface">{book.borrower.name}</span>
                </p>
                {book.borrower.contact && (
                  <p>
                    联系方式：<span className="text-on-surface">{book.borrower.contact}</span>
                  </p>
                )}
                <p>
                  借阅时间：<span className="text-on-surface">{new Date(book.borrower.date).toLocaleDateString()}</span>
                  <span className="ml-2 text-duo-blue">
                    (已借阅 {Math.max(1, Math.ceil((Date.now() - new Date(book.borrower.date).getTime()) / (1000 * 60 * 60 * 24)))} 天)
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-extrabold text-on-surface mb-6 flex items-center gap-2">
          <Quote size={24} className="text-duo-green" />
          读者读后感 ({book.reviews?.length || 0})
        </h2>
        
        {(!book.reviews || book.reviews.length === 0) ? (
          <div className="bg-surface rounded-3xl p-10 border-4 border-outline text-center">
            <p className="text-on-surface-variant font-bold">还没有人写过读后感，借阅并归还后留下您的感想吧！</p>
          </div>
        ) : (
          <div className="space-y-6">
            {book.reviews.map((review, index) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                key={index}
                className="bg-surface rounded-3xl p-6 border-4 border-outline shadow-sm relative overflow-hidden"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container border-2 border-outline flex items-center justify-center text-duo-blue">
                    <User size={20} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-on-surface">{review.name}</h4>
                    <p className="text-xs font-bold text-outline-variant">{new Date(review.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className="text-on-surface-variant font-bold leading-relaxed relative z-10 whitespace-pre-wrap">
                  {review.review}
                </p>
                <Quote size={120} className="absolute -bottom-6 -right-6 text-surface-container-high opacity-50 z-0" />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <BorrowModal
        book={selectedBookToBorrow}
        isOpen={!!selectedBookToBorrow}
        onClose={() => {
          setSelectedBookToBorrow(null);
          loadBook(); // Refresh book details after borrowing
        }}
      />

      <ReturnModal
        book={selectedBookToReturn}
        isOpen={!!selectedBookToReturn}
        onClose={() => {
          setSelectedBookToReturn(null);
          loadBook(); // Refresh book details after returning
        }}
      />
    </div>
  );
}
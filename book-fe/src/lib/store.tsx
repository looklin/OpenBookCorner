import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Book, Banner, Activity, WishlistItem } from './data';
import {
  fetchBooks,
  fetchBanner,
  fetchActivities,
  fetchWishlist,
  borrowBook as apiBorrowBook,
  returnBook as apiReturnBook,
  addBook as apiAddBook,
  addWish as apiAddWish,
  voteWish as apiVoteWish,
  updateBanner as apiUpdateBanner,
  uploadFile,
} from './api';

type AppState = {
  books: Book[];
  banner: Banner | null;
  activities: Activity[];
  wishlist: WishlistItem[];
  searchQuery: string;
  loading: boolean;
  error: string | null;
  borrowBook: (bookId: string, name: string, contact: string) => Promise<void>;
  returnBook: (bookId: string, review?: string) => Promise<void>;
  addBanner: (banner: Omit<Banner, 'uploadTime'>, file?: File) => Promise<void>;
  addBook: (book: Omit<Book, 'id' | 'status'> & { contributor: string }, coverFile?: File) => Promise<void>;
  addWish: (title: string, user: string) => Promise<void>;
  voteWish: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  refreshData: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 初始加载所有数据
  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [booksData, bannerData, activitiesData, wishlistData] = await Promise.all([
        fetchBooks({ limit: 100 }),
        fetchBanner(),
        fetchActivities({ limit: 50 }),
        fetchWishlist({ sort: 'votes', limit: 50 }),
      ]);
      setBooks(booksData.books);
      setBanner(bannerData);
      setActivities(activitiesData.activities);
      setWishlist(wishlistData.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // 借阅图书
  const borrowBook = useCallback(async (bookId: string, name: string, contact: string) => {
    try {
      await apiBorrowBook(bookId, name, contact);
      // 更新本地状态
      setBooks(prev => prev.map(b =>
        b.id === bookId
          ? { ...b, status: 'borrowed', borrower: { name, contact, date: Date.now() } }
          : b
      ));
      // 重新加载活动动态
      const activitiesData = await fetchActivities({ limit: 50 });
      setActivities(activitiesData.activities);
    } catch (err) {
      throw err;
    }
  }, []);

  // 归还图书
  const returnBook = useCallback(async (bookId: string, review?: string) => {
    try {
      await apiReturnBook(bookId, review);
      // 更新本地状态
      setBooks(prev => prev.map(b =>
        b.id === bookId
          ? { ...b, status: 'available', borrower: undefined }
          : b
      ));
      // 重新加载活动动态
      const activitiesData = await fetchActivities({ limit: 50 });
      setActivities(activitiesData.activities);
    } catch (err) {
      throw err;
    }
  }, []);

  // 更新横幅
  const addBanner = useCallback(async (newBanner: Omit<Banner, 'uploadTime'>, file?: File) => {
    try {
      let mediaUrl = newBanner.mediaUrl;
      // 如果有文件，先上传
      if (file) {
        const uploadResult = await uploadFile(file, 'banner');
        mediaUrl = uploadResult.url;
      }

      await apiUpdateBanner({
        mediaUrl,
        mediaType: newBanner.mediaType,
        uploaderName: newBanner.uploaderName,
        message: newBanner.message,
        theme: newBanner.theme,
      });

      // 更新本地状态
      setBanner({
        ...newBanner,
        mediaUrl,
        uploadTime: Date.now(),
      });

      // 重新加载活动动态
      const activitiesData = await fetchActivities({ limit: 50 });
      setActivities(activitiesData.activities);
    } catch (err) {
      throw err;
    }
  }, []);

  // 添加图书
  const addBook = useCallback(async (book: Omit<Book, 'id' | 'status'> & { contributor: string }, coverFile?: File) => {
    try {
      let cover = book.cover;
      // 如果有文件，先上传
      if (coverFile) {
        const uploadResult = await uploadFile(coverFile, 'cover');
        cover = uploadResult.url;
      }

      const newBook = await apiAddBook({
        title: book.title,
        author: book.author,
        cover,
        description: book.description || '',
        tags: book.tags,
        contributor: book.contributor,
      });

      // 更新本地状态
      setBooks(prev => [newBook, ...prev]);

      // 重新加载活动动态
      const activitiesData = await fetchActivities({ limit: 50 });
      setActivities(activitiesData.activities);
    } catch (err) {
      throw err;
    }
  }, []);

  // 添加心愿
  const addWish = useCallback(async (title: string, user: string) => {
    try {
      const newItem = await apiAddWish(title, user);
      // 更新本地状态
      setWishlist(prev => [newItem, ...prev].sort((a, b) => b.votes - a.votes));

      // 重新加载活动动态
      const activitiesData = await fetchActivities({ limit: 50 });
      setActivities(activitiesData.activities);
    } catch (err) {
      throw err;
    }
  }, []);

  // 投票
  const voteWish = useCallback(async (id: string) => {
    try {
      const newVotes = await apiVoteWish(id);
      // 更新本地状态
      setWishlist(prev =>
        prev.map(w => w.id === id ? { ...w, votes: newVotes } : w)
          .sort((a, b) => b.votes - a.votes)
      );
    } catch (err) {
      throw err;
    }
  }, []);

  // 刷新数据
  const refreshData = useCallback(async () => {
    await loadInitialData();
  }, [loadInitialData]);

  return (
    <AppContext.Provider value={{
      books,
      banner,
      activities,
      wishlist,
      searchQuery,
      loading,
      error,
      borrowBook,
      returnBook,
      addBanner,
      addBook,
      addWish,
      voteWish,
      setSearchQuery,
      refreshData,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
};
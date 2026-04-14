import { Book, Banner, Activity, WishlistItem } from './data';

// API基础路径 - 生产环境使用nginx代理路径，开发环境使用完整URL
const API_BASE = import.meta.env.PROD ? '/book-api/api' : 'http://localhost:3001/api';
const UPLOADS_URL = import.meta.env.PROD ? '/book-uploads' : 'http://localhost:3001/uploads';

// 通用请求函数
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  const data = await response.json();
  if (data.code !== 0) {
    throw new Error(data.message || '请求失败');
  }
  return data.data;
}

// 转换后端数据到前端格式
function transformBook(book: any): Book {
  // 处理封面URL：如果是/uploads路径则替换为nginx代理路径
  let cover = book.cover || '';
  if (cover.startsWith('/uploads/')) {
    cover = UPLOADS_URL + cover.substring('/uploads'.length);
  }
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    cover,
    description: book.description || '',
    tags: book.tags || [],
    status: book.status,
    borrower: book.borrower ? {
      name: book.borrower.name,
      contact: book.borrower.contact,
      date: book.borrower.date * 1000, // 转换为毫秒
    } : undefined,
    reviews: book.reviews ? book.reviews.map((r: any) => ({
      name: r.name,
      review: r.review,
      date: r.date * 1000
    })) : undefined,
  };
}

function transformBanner(banner: any): Banner | null {
  if (!banner) return null;
  // 处理媒体URL：如果是/uploads路径则替换为nginx代理路径
  let mediaUrl = banner.mediaUrl || '';
  if (mediaUrl.startsWith('/uploads/')) {
    mediaUrl = UPLOADS_URL + mediaUrl.substring('/uploads'.length);
  }
  return {
    mediaUrl,
    mediaType: banner.mediaType,
    uploaderName: banner.uploaderName,
    message: banner.message || '',
    theme: banner.theme || '',
    uploadTime: banner.uploadTime * 1000,
  };
}

function transformActivity(activity: any): Activity {
  return {
    id: activity.id,
    type: activity.type,
    user: activity.user,
    content: activity.content,
    time: activity.created_at * 1000,
  };
}

function transformWishlistItem(item: any): WishlistItem {
  return {
    id: item.id,
    title: item.title,
    user: item.user,
    time: item.created_at * 1000,
    votes: item.votes,
  };
}

// 图书相关API
export async function fetchBooks(params?: {
  status?: 'available' | 'borrowed';
  tag?: string;
  page?: number;
  limit?: number;
}): Promise<{ books: Book[]; total: number }> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.tag) query.set('tag', params.tag);
  if (params?.page) query.set('page', params.page.toString());
  if (params?.limit) query.set('limit', params.limit.toString());
  
  const data = await request<{ books: any[]; total: number }>(`/books?${query.toString()}`);
  return {
    books: data.books.map(transformBook),
    total: data.total,
  };
}

export async function fetchBook(id: string): Promise<Book> {
  const data = await request<any>(`/books/${id}`);
  return transformBook(data);
}

export async function searchBooks(q: string): Promise<Book[]> {
  const data = await request<{ books: any[] }>(`/books/search?q=${encodeURIComponent(q)}`);
  return data.books.map(transformBook);
}

export async function fetchRandomBook(): Promise<Book> {
  const data = await request<any>(`/books/random`);
  return transformBook(data);
}

export async function addBook(book: {
  title: string;
  author: string;
  cover: string;
  description?: string;
  tags: string[];
  contributor: string;
}): Promise<Book> {
  const data = await request<any>('/books', {
    method: 'POST',
    body: JSON.stringify(book),
  });
  return transformBook(data);
}

export async function borrowBook(bookId: string, borrowerName: string, borrowerContact: string): Promise<void> {
  await request(`/books/${bookId}/borrow`, {
    method: 'POST',
    body: JSON.stringify({ borrowerName, borrowerContact }),
  });
}

export async function returnBook(bookId: string, review?: string): Promise<void> {
  await request(`/books/${bookId}/return`, {
    method: 'POST',
    body: JSON.stringify({ review }),
  });
}

// 心愿单相关API
export async function fetchWishlist(params?: {
  sort?: 'votes' | 'time';
  page?: number;
  limit?: number;
}): Promise<{ items: WishlistItem[]; total: number }> {
  const query = new URLSearchParams();
  if (params?.sort) query.set('sort', params.sort);
  if (params?.page) query.set('page', params.page.toString());
  if (params?.limit) query.set('limit', params.limit.toString());
  
  const data = await request<{ items: any[]; total: number }>(`/wishlist?${query.toString()}`);
  return {
    items: data.items.map(transformWishlistItem),
    total: data.total,
  };
}

export async function addWish(title: string, user: string): Promise<WishlistItem> {
  const data = await request<any>('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ title, user }),
  });
  return transformWishlistItem(data);
}

export async function voteWish(id: string): Promise<number> {
  const data = await request<{ votes: number }>(`/wishlist/${id}/vote`, {
    method: 'POST',
  });
  return data.votes;
}

// 活动动态API
export async function fetchActivities(params?: {
  type?: 'request' | 'contribute' | 'borrow' | 'banner' | 'return';
  page?: number;
  limit?: number;
}): Promise<{ activities: Activity[]; total: number }> {
  const query = new URLSearchParams();
  if (params?.type) query.set('type', params.type);
  if (params?.page) query.set('page', params.page.toString());
  if (params?.limit) query.set('limit', (params.limit || 20).toString());
  
  const data = await request<{ activities: any[]; total: number }>(`/activities?${query.toString()}`);
  return {
    activities: data.activities.map(transformActivity),
    total: data.total,
  };
}

// 横幅相关API
export async function fetchBanner(): Promise<Banner | null> {
  const data = await request<any | null>(`/banner`);
  return transformBanner(data);
}

export async function updateBanner(banner: {
  mediaUrl: string;
  mediaType: 'image' | 'video';
  uploaderName: string;
  message: string;
  theme?: string;
}): Promise<void> {
  await request('/banner', {
    method: 'POST',
    body: JSON.stringify(banner),
  });
}

// 文件上传API
export async function uploadFile(file: File, type?: 'cover' | 'banner'): Promise<{ url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);
  if (type) formData.append('type', type);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();
  if (data.code !== 0) {
    throw new Error(data.message || '上传失败');
  }
  // 返回URL：后端返回/uploads路径，替换为nginx代理路径
  let url = data.data.url;
  if (url.startsWith('/uploads/')) {
    url = UPLOADS_URL + url.substring('/uploads'.length);
  }
  return {
    url,
    filename: data.data.filename,
  };
}
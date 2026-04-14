// 图书类型
export interface Book {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  description: string | null;
  status: 'available' | 'borrowed';
  contributor: string | null;
  created_at: number;
  updated_at: number;
}

export interface BookWithTag extends Book {
  tags: string[];
}

export interface BookWithBorrower extends BookWithTag {
  borrower: {
    name: string;
    contact: string;
    date: number;
  } | null;
}

// 借阅记录
export interface BorrowRecord {
  id: string;
  book_id: string;
  borrower_name: string;
  borrower_contact: string;
  borrow_time: number;
  return_time: number | null;
  status: 'active' | 'returned';
  review?: string;
}

// 心愿单
export interface WishlistItem {
  id: string;
  title: string;
  user: string;
  votes: number;
  created_at: number;
  updated_at: number;
}

// 活动动态
export interface Activity {
  id: string;
  type: 'request' | 'contribute' | 'borrow' | 'banner' | 'return';
  user: string;
  content: string;
  related_id: string | null;
  created_at: number;
}

// 横幅
export interface Banner {
  id: string;
  media_url: string;
  media_type: 'image' | 'video';
  uploader_name: string;
  message: string | null;
  theme: string | null;
  is_active: number;
  created_at: number;
}

// 上传文件
export interface Upload {
  id: string;
  filename: string;
  original_name: string;
  file_path: string;
  file_type: 'image' | 'video';
  file_size: number;
  uploader: string | null;
  created_at: number;
}

// API响应类型
export interface ApiResponse<T = unknown> {
  code: number;
  data?: T;
  message?: string;
}

// 分页响应
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page?: number;
  limit?: number;
}

// 图书标签关联
export interface BookTag {
  id: number;
  book_id: string;
  tag: string;
}

// 心愿投票记录
export interface WishlistVote {
  id: number;
  wishlist_id: string;
  user_identifier: string;
  voted_at: number;
}
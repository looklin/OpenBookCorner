export type Book = {
  id: string;
  title: string;
  author: string;
  cover: string;
  description: string;
  tags: string[];
  status: 'available' | 'borrowed';
  borrower?: {
    name: string;
    contact: string;
    date: number;
  };
  reviews?: {
    name: string;
    review: string;
    date: number;
  }[];
};

export type Banner = {
  mediaUrl: string;
  mediaType: 'image' | 'video';
  uploaderName: string;
  message: string;
  theme: string;
  uploadTime: number;
};

export type Activity = {
  id: string;
  type: 'request' | 'contribute' | 'borrow' | 'banner';
  user: string;
  content: string;
  time: number;
};

export type WishlistItem = {
  id: string;
  title: string;
  user: string;
  time: number;
  votes: number;
};

// 初始数据已移除，现在从API获取

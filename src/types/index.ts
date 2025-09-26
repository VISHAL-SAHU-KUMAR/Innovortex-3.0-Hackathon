export interface Post {
  id: string;
  author: string;
  contentHash: string;
  timestamp: number;
  tipAmount: string;
  likeCount: string;
  liked?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  contentHash: string;
  timestamp: number;
}

export interface User {
  address: string;
  reputation: string;
}
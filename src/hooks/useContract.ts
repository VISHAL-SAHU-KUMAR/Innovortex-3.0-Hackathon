import { useState, useCallback } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { Post, Comment } from '../types';
import { ethers } from 'ethers';

export function useContract() {
  const { contract, account } = useWeb3();
  const [loading, setLoading] = useState(false);

  const createPost = useCallback(async (content: string) => {
    if (!contract) throw new Error('Contract not initialized');
    setLoading(true);
    try {
      const tx = await contract.createPost(content);
      await tx.wait();
      return tx;
    } finally {
      setLoading(false);
    }
  }, [contract]);

  const likePost = useCallback(async (postId: string) => {
    if (!contract) throw new Error('Contract not initialized');
    setLoading(true);
    try {
      const tx = await contract.likePost(postId);
      await tx.wait();
      return tx;
    } finally {
      setLoading(false);
    }
  }, [contract]);

  const tipPost = useCallback(async (postId: string, amount: string) => {
    if (!contract) throw new Error('Contract not initialized');
    setLoading(true);
    try {
      const tx = await contract.tipPost(postId, {
        value: ethers.parseEther(amount)
      });
      await tx.wait();
      return tx;
    } finally {
      setLoading(false);
    }
  }, [contract]);

  const addComment = useCallback(async (postId: string, content: string) => {
    if (!contract) throw new Error('Contract not initialized');
    setLoading(true);
    try {
      const tx = await contract.addComment(postId, content);
      await tx.wait();
      return tx;
    } finally {
      setLoading(false);
    }
  }, [contract]);

  const loadPosts = useCallback(async (): Promise<Post[]> => {
    if (!contract) return [];
    setLoading(true);
    try {
      const postCount = await contract.postCount();
      const posts: Post[] = [];
      
      for (let i = 1; i <= Number(postCount); i++) {
        const post = await contract.posts(i);
        const isLiked = account ? await contract.liked(i, account) : false;
        
        posts.push({
          id: post.id.toString(),
          author: post.author,
          contentHash: post.contentHash,
          timestamp: Number(post.timestamp),
          tipAmount: post.tipAmount.toString(),
          likeCount: post.likeCount.toString(),
          liked: isLiked
        });
      }
      
      return posts.reverse(); // Show newest first
    } finally {
      setLoading(false);
    }
  }, [contract, account]);

  const loadComments = useCallback(async (postId: string): Promise<Comment[]> => {
    if (!contract) return [];
    try {
      const comments = await contract.getPostComments(postId);
      return comments.map((comment: any) => ({
        id: comment.id.toString(),
        postId: comment.postId.toString(),
        author: comment.author,
        contentHash: comment.contentHash,
        timestamp: Number(comment.timestamp)
      }));
    } catch (error) {
      console.error('Error loading comments:', error);
      return [];
    }
  }, [contract]);

  const getUserReputation = useCallback(async (address: string): Promise<string> => {
    if (!contract) return '0';
    try {
      const reputation = await contract.reputation(address);
      return reputation.toString();
    } catch (error) {
      console.error('Error getting reputation:', error);
      return '0';
    }
  }, [contract]);

  return {
    createPost,
    likePost,
    tipPost,
    addComment,
    loadPosts,
    loadComments,
    getUserReputation,
    loading
  };
}
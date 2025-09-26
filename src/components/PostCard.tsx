import React, { useState } from 'react';
import { Heart, MessageCircle, Send, DollarSign, Clock, ExternalLink } from 'lucide-react';
import { Post } from '../types';
import { useContract } from '../hooks/useContract';
import { useWeb3 } from '../contexts/Web3Context';
import { ethers } from 'ethers';
import CommentModal from './CommentModal';

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { isConnected } = useWeb3();
  const { likePost, tipPost, loading } = useContract();
  const [showComments, setShowComments] = useState(false);
  const [tipAmount, setTipAmount] = useState('0.001');
  const [showTipModal, setShowTipModal] = useState(false);

  const formatAddress = (address: string) => 
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  const formatTimeAgo = (timestamp: number) => {
    const now = Math.floor(Date.now() / 1000);
    const diff = now - timestamp;
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleLike = async () => {
    if (!isConnected) return;
    try {
      await likePost(post.id);
      onUpdate();
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleTip = async () => {
    if (!isConnected || !tipAmount) return;
    try {
      await tipPost(post.id, tipAmount);
      setShowTipModal(false);
      setTipAmount('0.001');
      onUpdate();
    } catch (error) {
      console.error('Error tipping post:', error);
    }
  };

  const isIPFSHash = (content: string) => 
    content.startsWith('Qm') || content.startsWith('bafy');

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {post.author.slice(2, 4).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{formatAddress(post.author)}</p>
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <Clock className="h-3 w-3" />
                  <span>{formatTimeAgo(post.timestamp)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="mb-4">
            {isIPFSHash(post.contentHash) ? (
              <div className="space-y-2">
                <p className="text-gray-600 text-sm">IPFS Content:</p>
                <a
                  href={`https://ipfs.io/ipfs/${post.contentHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span className="font-mono text-sm">View Media</span>
                </a>
              </div>
            ) : (
              <p className="text-gray-900 text-base leading-relaxed">{post.contentHash}</p>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center space-x-6 mb-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Heart className="h-4 w-4" />
              <span>{post.likeCount} likes</span>
            </div>
            <div className="flex items-center space-x-1">
              <DollarSign className="h-4 w-4" />
              <span>{parseFloat(ethers.formatEther(post.tipAmount)).toFixed(4)} ETH tips</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLike}
                disabled={!isConnected || loading || post.liked}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  post.liked
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                } disabled:opacity-50`}
              >
                <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                <span>Like</span>
              </button>

              <button
                onClick={() => setShowComments(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Comment</span>
              </button>
            </div>

            <button
              onClick={() => setShowTipModal(true)}
              disabled={!isConnected || loading}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>Tip</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tip Modal */}
      {showTipModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Tip this Post</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (ETH)
              </label>
              <input
                type="number"
                step="0.001"
                value={tipAmount}
                onChange={(e) => setTipAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="0.001"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowTipModal(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleTip}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Tip'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {showComments && (
        <CommentModal
          postId={post.id}
          onClose={() => setShowComments(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}
import React, { useState } from 'react';
import { Send, Image, Link, Type } from 'lucide-react';
import { useContract } from '../hooks/useContract';
import { useWeb3 } from '../contexts/Web3Context';

interface CreatePostProps {
  onPostCreated: () => void;
}

export default function CreatePost({ onPostCreated }: CreatePostProps) {
  const { isConnected } = useWeb3();
  const { createPost, loading } = useContract();
  const [content, setContent] = useState('');
  const [contentType, setContentType] = useState<'text' | 'ipfs'>('text');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !content.trim()) return;

    try {
      await createPost(content.trim());
      setContent('');
      onPostCreated();
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
        <div className="max-w-sm mx-auto">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="h-8 w-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Share Your Thoughts</h3>
          <p className="text-gray-600 mb-4">
            Connect your wallet to start sharing posts and earning tips from the community.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">You</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Create a Post</h3>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Content Type Toggle */}
          <div className="flex space-x-2 mb-4">
            <button
              type="button"
              onClick={() => setContentType('text')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                contentType === 'text'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Type className="h-4 w-4" />
              <span>Text</span>
            </button>
            <button
              type="button"
              onClick={() => setContentType('ipfs')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                contentType === 'ipfs'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Link className="h-4 w-4" />
              <span>IPFS Hash</span>
            </button>
          </div>

          {/* Content Input */}
          <div className="mb-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                contentType === 'text'
                  ? "What's on your mind?"
                  : "Enter IPFS hash (e.g., QmHash... or bafy...)"
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
              rows={4}
              maxLength={500}
            />
            <div className="flex justify-between items-center mt-2">
              <div className="text-xs text-gray-500">
                {contentType === 'ipfs' && (
                  <span>Enter a valid IPFS hash to share media content</span>
                )}
              </div>
              <div className="text-xs text-gray-400">
                {content.length}/500
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
            >
              <Send className="h-4 w-4" />
              <span>{loading ? 'Posting...' : 'Post'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
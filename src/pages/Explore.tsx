import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Crown, Search } from 'lucide-react';
import { useContract } from '../hooks/useContract';
import { Post } from '../types';
import PostCard from '../components/PostCard';
import { ethers } from 'ethers';

export default function Explore() {
  const { loadPosts } = useContract();
  const [posts, setPosts] = useState<Post[]>([]);
  const [sortBy, setSortBy] = useState<'recent' | 'likes' | 'tips'>('recent');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const postsData = await loadPosts();
      setPosts(postsData);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedPosts = posts
    .filter(post => 
      post.contentHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'likes':
          return parseInt(b.likeCount) - parseInt(a.likeCount);
        case 'tips':
          return parseFloat(ethers.formatEther(b.tipAmount)) - parseFloat(ethers.formatEther(a.tipAmount));
        default:
          return b.timestamp - a.timestamp;
      }
    });

  const topCreators = posts.reduce((acc, post) => {
    if (!acc[post.author]) {
      acc[post.author] = {
        author: post.author,
        posts: 0,
        likes: 0,
        tips: 0
      };
    }
    acc[post.author].posts += 1;
    acc[post.author].likes += parseInt(post.likeCount);
    acc[post.author].tips += parseFloat(ethers.formatEther(post.tipAmount));
    return acc;
  }, {} as Record<string, any>);

  const topCreatorsList = Object.values(topCreators)
    .sort((a: any, b: any) => b.tips - a.tips)
    .slice(0, 5);

  const formatAddress = (address: string) => 
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Explore</h1>
        <p className="text-gray-600">Discover trending posts and top creators in the community</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Search */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Search className="h-5 w-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Search</h3>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search posts or users..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Sort Options */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="h-5 w-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Sort By</h3>
            </div>
            <div className="space-y-2">
              {[
                { value: 'recent', label: 'Most Recent' },
                { value: 'likes', label: 'Most Liked' },
                { value: 'tips', label: 'Most Tipped' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value as any)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    sortBy === option.value
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Top Creators */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Crown className="h-5 w-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Top Creators</h3>
            </div>
            <div className="space-y-3">
              {topCreatorsList.map((creator: any, index) => (
                <div key={creator.author} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold text-xs">
                      {creator.author.slice(2, 4).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {formatAddress(creator.author)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {creator.tips.toFixed(3)} ETH earned
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-sm font-semibold text-purple-600">#{index + 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{posts.length}</p>
                    <p className="text-sm text-gray-600">Total Posts</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {posts.reduce((sum, post) => sum + parseInt(post.likeCount), 0)}
                    </p>
                    <p className="text-sm text-gray-600">Total Likes</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Crown className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {Object.keys(topCreators).length}
                    </p>
                    <p className="text-sm text-gray-600">Active Creators</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Posts Feed */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading posts...</p>
              </div>
            ) : filteredAndSortedPosts.length > 0 ? (
              <div className="space-y-6">
                {filteredAndSortedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onUpdate={fetchPosts}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-12 w-12 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-600">
                  {searchTerm ? `No posts match your search for "${searchTerm}"` : 'No posts available yet'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
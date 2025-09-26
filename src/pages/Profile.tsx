import React, { useState, useEffect } from 'react';
import { User, Award, DollarSign, Heart, MessageCircle } from 'lucide-react';
import { useWeb3 } from '../contexts/Web3Context';
import { useContract } from '../hooks/useContract';
import { Post } from '../types';
import PostCard from '../components/PostCard';
import { ethers } from 'ethers';

export default function Profile() {
  const { account, isConnected } = useWeb3();
  const { loadPosts, getUserReputation } = useContract();
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [reputation, setReputation] = useState('0');
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalTips: '0'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConnected && account) {
      loadUserData();
    }
  }, [isConnected, account]);

  const loadUserData = async () => {
    if (!account) return;
    
    setLoading(true);
    try {
      // Load all posts and filter user's posts
      const allPosts = await loadPosts();
      const userPostsData = allPosts.filter(post => 
        post.author.toLowerCase() === account.toLowerCase()
      );
      setUserPosts(userPostsData);

      // Calculate stats
      const totalLikes = userPostsData.reduce((sum, post) => 
        sum + parseInt(post.likeCount), 0
      );
      const totalTips = userPostsData.reduce((sum, post) => 
        sum + parseFloat(ethers.formatEther(post.tipAmount)), 0
      );

      setStats({
        totalPosts: userPostsData.length,
        totalLikes,
        totalTips: totalTips.toFixed(4)
      });

      // Load reputation
      const userReputation = await getUserReputation(account);
      setReputation(ethers.formatEther(userReputation));
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address: string) => 
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="h-10 w-10 text-purple-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Connect Your Wallet</h2>
          <p className="text-gray-600 max-w-md mx-auto">
            Connect your wallet to view your profile, posts, and reputation in the OnChain Social community.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-purple-600 to-blue-600"></div>
        <div className="px-6 pb-6">
          <div className="flex items-start space-x-4 -mt-12">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center border-4 border-white">
              <span className="text-white font-bold text-lg">
                {account?.slice(2, 4).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 pt-12">
              <h1 className="text-2xl font-bold text-gray-900">{formatAddress(account!)}</h1>
              <p className="text-gray-600">OnChain Social Member</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPosts}</p>
              <p className="text-sm text-gray-600">Posts</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Heart className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalLikes}</p>
              <p className="text-sm text-gray-600">Likes</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTips}</p>
              <p className="text-sm text-gray-600">ETH Earned</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{parseFloat(reputation).toFixed(2)}</p>
              <p className="text-sm text-gray-600">Reputation</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Your Posts</h2>
        
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your posts...</p>
          </div>
        ) : userPosts.length > 0 ? (
          <div className="space-y-6">
            {userPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdate={loadUserData}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="h-10 w-10 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              You haven't created any posts yet. Share your thoughts with the community to get started!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
import React from 'react';
import { Wallet, Zap, Users, Shield, TrendingUp } from 'lucide-react';
import { useWeb3 } from '../contexts/Web3Context';

export default function Welcome() {
  const { connect, isConnecting } = useWeb3();

  const features = [
    {
      icon: Users,
      title: 'Decentralized Social',
      description: 'Connect with users without centralized control. Your data remains on the blockchain.'
    },
    {
      icon: Zap,
      title: 'Earn from Content',
      description: 'Receive tips directly from your audience. Build reputation through quality content.'
    },
    {
      icon: Shield,
      title: 'Censorship Resistant',
      description: 'No single entity can remove your content. True freedom of expression on-chain.'
    },
    {
      icon: TrendingUp,
      title: 'Build Reputation',
      description: 'Gain reputation points through likes and tips. Build your on-chain social identity.'
    }
  ];

  return (
    <div className="min-h-[80vh] flex items-center">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full mb-8">
            <Zap className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Welcome to <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">OnChain Social</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            The first fully decentralized social media platform. Share your thoughts, earn from your content, and build your reputation on the blockchain.
          </p>
          
          <button
            onClick={connect}
            disabled={isConnecting}
            className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 text-lg font-semibold shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            <Wallet className="h-6 w-6" />
            <span>{isConnecting ? 'Connecting...' : 'Connect Wallet to Get Started'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full mb-6">
                  <Icon className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto">
                  1
                </div>
                <h4 className="text-lg font-semibold">Connect Wallet</h4>
                <p className="text-gray-600">Use MetaMask or any Web3 wallet to connect and authenticate</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto">
                  2
                </div>
                <h4 className="text-lg font-semibold">Create & Share</h4>
                <p className="text-gray-600">Share your thoughts, media, or IPFS content with the community</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto">
                  3
                </div>
                <h4 className="text-lg font-semibold">Earn & Engage</h4>
                <p className="text-gray-600">Receive tips and likes, build reputation, and grow your audience</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
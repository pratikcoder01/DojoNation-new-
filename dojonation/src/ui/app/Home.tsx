import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, TrendingUp, Clock, Heart, Play, MoreHorizontal, Users, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { VideoService } from '../../services/production';
import type { TrainingVideo } from '../types/database';
import styles from './Home.module.css';

export const Home: React.FC = () => {
    const { user } = useAuth();
    const [videos, setVideos] = useState<TrainingVideo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState<'trending' | 'following'>('trending');

    useEffect(() => {
        loadVideos();
    }, [user, activeFilter]);

    const loadVideos = async () => {
        if (!user) return;

        try {
            setLoading(true);
            setError('');

            let response;
            if (activeFilter === 'trending') {
                response = await VideoService.getPublicVideos(20);
            } else {
                // Following - get videos from user's dojo
                if (user && user.user_metadata?.dojo_id) {
                    response = await VideoService.getDojoVideos(user.user_metadata.dojo_id, 20);
                } else {
                    response = { data: [], error: null };
                }
            }

            if (response.error) {
                setError(response.error.message);
            } else if (response.data) {
                // Enrich video data with user info
                const enrichedVideos = response.data.map(video => ({
                    ...video,
                    userName: video.profiles?.full_name || 'Unknown User',
                    beltColor: video.profiles?.current_belt || 'white',
                    dojoName: 'Dojo Member', // Could be fetched from profile
                    timeAgo: formatTimeAgo(video.created_at),
                    description: video.description || 'Training session',
                    likes: video.respect_count, // Using respect instead of likes
                    comments: 0, // Could be implemented later
                }));
                setVideos(enrichedVideos);
            }
        } catch (err) {
            setError('Failed to load videos');
        } finally {
            setLoading(false);
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        
        if (diffInHours < 1) return 'Just now';
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInHours < 48) return 'Yesterday';
        return `${Math.floor(diffInHours / 24)}d ago`;
    };

    if (loading) {
        return (
            <div className="w-full max-w-2xl mx-auto px-4 py-4">
                <div className="flex items-center justify-center mb-6">
                    <h1 className="text-xl font-bold text-white">Karate Feed</h1>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 ml-4"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full max-w-2xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-xl font-bold text-white">Karate Feed</h1>
                    <div className="flex gap-2">
                        <span className="px-3 py-1 bg-red-500 rounded-full text-xs font-bold text-white">Trending</span>
                        <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400">Following</span>
                    </div>
                </div>
                <div className="p-8 bg-red-500/10 border border-red-500/20 rounded-lg text-center text-red-500">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-bold text-white">Karate Feed</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveFilter('trending')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                            activeFilter === 'trending' 
                                ? 'bg-red-500 text-white' 
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                    >
                        Trending
                    </button>
                    <button
                        onClick={() => setActiveFilter('following')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                            activeFilter === 'following' 
                                ? 'bg-red-500 text-white' 
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                    >
                        Following
                    </button>
                </div>
            </div>

            {videos.length === 0 ? (
                <div className="p-8 bg-slate-800 rounded-lg border border-slate-700 text-center text-slate-400">
                    <div className="mb-4">
                        <svg className="w-16 h-16 mx-auto text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 01 4 8.618m0 2.618l4.553 2.276A1 1 0 01 15 10zm0 0L8.618 18.426a1 1 0 01-1.236-.957l-1.382-2.764A1 1 0 00 4 12.618m0 2.618l1.382 2.764a1 1 0 001.236.957L8.618 18.426z" />
                        </svg>
                    </div>
                    <p>No training videos found</p>
                    <p className="text-sm mt-2">
                        {activeFilter === 'trending' 
                            ? 'Be the first to share your training!' 
                            : 'Join a dojo to see training from your community!'}
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {videos.map(video => (
                        <VideoCard
                            key={video.id}
                            {...video}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

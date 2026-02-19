import React from 'react';
import { VideoCard } from './components/VideoCard';

const FEED_DATA = [
    {
        id: 1,
        userName: 'Miguel Diaz',
        beltColor: 'black',
        dojoName: 'Eagle Fang',
        timeAgo: '2h ago',
        description: 'Working on my tornado kick mechanics. Feedback appreciated! 🥋🌪️',
        likes: 42,
        comments: 5,
    },
    {
        id: 2,
        userName: 'Samantha LaRusso',
        beltColor: 'black',
        dojoName: 'Miyagi-Do',
        timeAgo: '4h ago',
        description: 'Perfecting the balance drill. Breathe in, breathe out. 🧘‍♀️',
        likes: 89,
        comments: 12,
    },
    {
        id: 3,
        userName: 'Robby Keene',
        beltColor: 'black',
        dojoName: 'Cobra Kai',
        timeAgo: '6h ago',
        description: 'No mercy in training today. Full intensity session.',
        likes: 67,
        comments: 8,
    }
];

export const Home: React.FC = () => {
    return (
        <div className="w-full max-w-2xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-bold text-white">Karate Feed</h1>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-red-500 rounded-full text-xs font-bold text-white">Trending</span>
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400">Following</span>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {FEED_DATA.map(post => (
                    <VideoCard
                        key={post.id}
                        {...post}
                    />
                ))}
            </div>
        </div>
    );
};

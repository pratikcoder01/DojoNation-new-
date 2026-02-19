import React from 'react';
import { Trophy, Users, Sword } from 'lucide-react';
import { Card } from '../components/Card';

export const Challenges: React.FC = () => {
    return (
        <div className="p-4 flex flex-col gap-6 max-w-2xl mx-auto">
            <h1 className="text-xl font-bold text-white">Challenges & Tournaments</h1>

            <div className="grid grid-cols-2 gap-4">
                <Card className="flex flex-col items-center justify-center gap-2 border-red-500/50 bg-red-500/10" padding="lg">
                    <Trophy size={32} className="text-red-500" />
                    <div className="font-bold text-white">Tournaments</div>
                    <div className="text-xs text-red-400">3 Upcoming</div>
                </Card>
                <Card className="flex flex-col items-center justify-center gap-2" padding="lg">
                    <Sword size={32} className="text-blue-500" />
                    <div className="font-bold text-white">Sparring</div>
                    <div className="text-xs text-slate-400">Find Partner</div>
                </Card>
            </div>

            <div>
                <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <Users size={18} />
                    Global Leaderboard
                </h2>
                <div className="flex flex-col gap-2">
                    {[1, 2, 3, 4, 5].map((rank) => (
                        <div key={rank} className="flex items-center gap-4 p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center font-bold
                        ${rank === 1 ? 'bg-yellow-500 text-black' :
                                    rank === 2 ? 'bg-slate-400 text-black' :
                                        rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-700 text-slate-400'}
                    `}>
                                {rank}
                            </div>
                            <div className="flex-1">
                                <div className="font-bold text-white">User {rank}</div>
                                <div className="text-xs text-slate-400">12,450 XP</div>
                            </div>
                            <div className="text-xs font-bold text-green-400">
                                +240
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

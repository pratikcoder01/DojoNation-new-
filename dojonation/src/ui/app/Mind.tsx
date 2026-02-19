import React from 'react';
import { Wind } from 'lucide-react';

export const Mind: React.FC = () => {
    return (
        <div className="p-4">
            <h1 className="text-xl font-bold text-white mb-4">Mind & Discipline</h1>
            <div className="flex flex-col gap-4">
                <div className="p-6 bg-slate-800 rounded-lg border border-slate-700 flex flex-col items-center gap-4">
                    <Wind size={48} className="text-blue-400" />
                    <div className="text-center">
                        <h3 className="text-lg font-bold text-white">Breathing Exercise</h3>
                        <p className="text-sm text-slate-400">Focus your chi with box breathing.</p>
                    </div>
                    <button className="px-6 py-2 bg-blue-500 text-white rounded-full font-bold">Start Session</button>
                </div>
            </div>
        </div>
    );
};

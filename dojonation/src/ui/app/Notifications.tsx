import React from 'react';

export const Notifications: React.FC = () => {
    return (
        <div className="p-4">
            <h1 className="text-xl font-bold text-white mb-4">Notifications</h1>
            <div className="flex flex-col gap-2">
                <div className="p-4 bg-slate-800 rounded-lg border-l-4 border-red-500">
                    <div className="font-bold text-white">Tournament Alert</div>
                    <div className="text-sm text-slate-400">All Valley Championship registration is open!</div>
                </div>
            </div>
        </div>
    );
};

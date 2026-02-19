import React from 'react';

export const Settings: React.FC = () => {
    return (
        <div className="p-4">
            <h1 className="text-xl font-bold text-white mb-4">Settings</h1>
            <div className="flex flex-col gap-2">
                <button className="p-4 bg-slate-800 rounded-lg text-left text-white hover:bg-slate-700">Profile Settings</button>
                <button className="p-4 bg-slate-800 rounded-lg text-left text-white hover:bg-slate-700">Notifications</button>
                <button className="p-4 bg-slate-800 rounded-lg text-left text-red-400 hover:bg-slate-700">Sign Out</button>
            </div>
        </div>
    );
};

import React from 'react';
import { MapPin } from 'lucide-react';

export const DojoMap: React.FC = () => {
    return (
        <div className="p-4 h-full flex flex-col">
            <h1 className="text-xl font-bold text-white mb-4">Global Dojo Map</h1>
            <div className="flex-1 bg-slate-800 rounded-lg border border-slate-700 flex flex-col items-center justify-center gap-4 text-slate-500">
                <MapPin size={48} className="text-slate-600" />
                <p>Map View Placeholder</p>
            </div>
        </div>
    );
};

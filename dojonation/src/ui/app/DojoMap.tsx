import React, { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { DojoService } from '../../services/dojo.service';
import styles from './DojoMap.module.css';

export const DojoMap: React.FC = () => {
    const { profile, user } = useAuth();
    const [allDojos, setAllDojos] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');
    const [joinedDojo, setJoinedDojo] = useState<any>(null);

    useEffect(() => {
        loadAllDojos();
    }, []);

    const loadAllDojos = async () => {
        setLoading(true);
        const { data, error } = await DojoService.getAllDojos();
        if (error) {
            setError(error.message);
        } else {
            setAllDojos(data || []);
        }
        setLoading(false);
    };

    const handleJoinDojo = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!user) {
            setError('You must be logged in to join a dojo');
            return;
        }

        if (!inviteCode.trim()) {
            setError('Please enter an invite code');
            return;
        }

        setLoading(true);
        setError('');

        const { error: joinError } = await DojoService.joinDojo(inviteCode.trim());
        
        if (joinError) {
            setError(joinError.message);
        } else {
            setJoinedDojo({ name: 'Joined Successfully!', message: 'You have joined the dojo!' });
            setInviteCode('');
        }

        setLoading(false);
    };

    if (loading) {
        return (
            <div className="p-4 h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="p-4 h-full flex flex-col">
            <h1 className="text-xl font-bold text-white mb-4">Global Dojo Map</h1>
            
            {/* Join Dojo Section */}
            <div className="mb-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
                <h2 className="text-lg font-bold text-white mb-4">Join Dojo</h2>
                
                {joinedDojo ? (
                    <div className="text-center">
                        <div className="text-green-500 text-lg font-bold mb-2">{joinedDojo.name}</div>
                        <p className="text-slate-300">{joinedDojo.message}</p>
                    </div>
                ) : (
                    <form onSubmit={handleJoinDojo} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Invite Code</label>
                            <input
                                type="text"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                placeholder="Enter dojo invite code"
                                className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                required
                            />
                        </div>
                        
                        {error && (
                            <div className="text-red-500 text-sm text-center">{error}</div>
                        )}
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Joining Dojo...' : 'Join Dojo'}
                        </button>
                    </form>
                )}
            </div>

            {/* All Dojos List */}
            <div className="flex-1">
                <h2 className="text-lg font-bold text-white mb-4">Available Dojos</h2>
                
                {allDojos.length === 0 ? (
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 text-center text-slate-500">
                        No dojos available
                    </div>
                ) : (
                    <div className="space-y-2">
                        {allDojos.map(dojo => (
                            <div key={dojo.id} className="p-3 bg-slate-800 rounded-lg border border-slate-700">
                                <h3 className="text-white font-medium">{dojo.name}</h3>
                                <p className="text-slate-300 text-sm">{dojo.city}, {dojo.country}</p>
                                <p className="text-slate-300 text-xs">Members: {dojo.max_members}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

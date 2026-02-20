import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { DojoService } from '../../services/dojo.service';
import { canCreateDojo } from '../utils/roleGuard';
import styles from './Settings.module.css';

export const Settings: React.FC = () => {
    const { profile, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [showDojoForm, setShowDojoForm] = useState(false);
    const [dojoData, setDojoData] = useState({
        name: '',
        description: '',
        city: '',
        country: '',
        address: '',
        phone: '',
        email: '',
        website: ''
    });
    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user && profile) {
            loadMyDojo();
        }
    }, [user, profile]);

    const loadMyDojo = async () => {
        if (!user || !profile) return;

        const { data: dojo, error } = await DojoService.getMyDojo();
        if (dojo) {
            setInviteCode(dojo.invite_code);
        }
    };

    const handleCreateDojo = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!user || !profile || !canCreateDojo(profile.role)) {
            setError('Only sensei can create dojos');
            return;
        }

        setLoading(true);
        setError('');

        const { data: dojo, error } = await DojoService.createDojo(dojoData);
        
        if (error) {
            setError(error.message);
        } else if (dojo) {
            setInviteCode(dojo.invite_code);
            setShowDojoForm(false);
        }

        setLoading(false);
    };

    const handleCopyInviteCode = () => {
        if (inviteCode) {
            navigator.clipboard.writeText(inviteCode);
            alert('Invite code copied to clipboard!');
        }
    };

    if (loading) {
        return (
            <div className="p-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            </div>
        );
    }

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold text-white mb-6">Settings</h1>
            
            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 mb-4">
                    {error}
                </div>
            )}

            {/* Dojo Creation Section */}
            {profile?.role === 'sensei' && (
                <div className="mb-6">
                    <h2 className="text-lg font-bold text-white mb-4">Dojo Management</h2>
                    
                    {!profile.dojo_id ? (
                        <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                            <h3 className="text-white font-medium mb-2">Your Dojo</h3>
                            <p className="text-slate-300 mb-4">Invite Code: <span className="font-mono bg-slate-700 px-2 py-1 rounded">{inviteCode}</span></p>
                            <button
                                onClick={handleCopyInviteCode}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                            >
                                Copy Invite Code
                            </button>
                        </div>
                    ) : (
                        <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                            <h3 className="text-white font-medium mb-4">Create Your Dojo</h3>
                            
                            {showDojoForm ? (
                                <form onSubmit={handleCreateDojo} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Dojo Name</label>
                                        <input
                                            type="text"
                                            value={dojoData.name}
                                            onChange={(e) => setDojoData({...dojoData, name: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                            required
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                                        <textarea
                                            value={dojoData.description}
                                            onChange={(e) => setDojoData({...dojoData, description: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                            rows={3}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">City</label>
                                        <input
                                            type="text"
                                            value={dojoData.city}
                                            onChange={(e) => setDojoData({...dojoData, city: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                            required
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Country</label>
                                        <input
                                            type="text"
                                            value={dojoData.country}
                                            onChange={(e) => setDojoData({...dojoData, country: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                            required
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Address</label>
                                        <input
                                            type="text"
                                            value={dojoData.address}
                                            onChange={(e) => setDojoData({...dojoData, address: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Phone</label>
                                        <input
                                            type="tel"
                                            value={dojoData.phone}
                                            onChange={(e) => setDojoData({...dojoData, phone: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                                        <input
                                            type="email"
                                            value={dojoData.email}
                                            onChange={(e) => setDojoData({...dojoData, email: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Website</label>
                                        <input
                                            type="url"
                                            value={dojoData.website}
                                            onChange={(e) => setDojoData({...dojoData, website: e.target.value})}
                                            className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                        />
                                    </div>
                                    
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Creating Dojo...' : 'Create Dojo'}
                                    </button>
                                </form>
                            ) : (
                                <button
                                    onClick={() => setShowDojoForm(true)}
                                    className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                                >
                                    Create Dojo
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { Check, Upload, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { BeltRequestService } from '../../services/belt.service';
import { cn } from '../utils/cn';
import type { BeltRequest } from '../types/database';
import styles from './BeltTracker.module.css';

const BELTS = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'brown', 'black'];

export const BeltTracker: React.FC = () => {
    const { profile, user } = useAuth();
    const [beltRequests, setBeltRequests] = useState<BeltRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [showRequestForm, setShowRequestForm] = useState(false);
    const [selectedBelt, setSelectedBelt] = useState('');
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            loadBeltRequests();
        }
    }, [user]);

    const loadBeltRequests = async () => {
        if (!user) return;
        
        const { data, error } = await BeltRequestService.getUserBeltRequests(user.id);
        if (!error && data) {
            setBeltRequests(data);
        }
        setLoading(false);
    };

    const getCurrentBeltIndex = () => {
        if (!profile) return 0;
        return BELTS.indexOf(profile.current_belt.toLowerCase());
    };

    const getNextBelt = () => {
        const currentIndex = getCurrentBeltIndex();
        return currentIndex < BELTS.length - 1 ? BELTS[currentIndex + 1] : null;
    };

    const hasPendingRequest = () => {
        return beltRequests.some(req => req.status === 'pending');
    };

    const handleSubmitRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !selectedBelt || !videoFile) return;

        setSubmitting(true);
        
        try {
            // Create belt request
            const { error: videoError } = await BeltRequestService.createBeltRequest({
                user_id: user.id,
                requested_belt: selectedBelt,
                video_proof_url: 'placeholder' // Will be updated with actual video URL
            });

            if (videoError) throw videoError;

            // TODO: Handle actual video upload to storage
            alert('Belt request submitted successfully!');
            setShowRequestForm(false);
            setSelectedBelt('');
            setVideoFile(null);
            loadBeltRequests();
        } catch (error) {
            alert('Error submitting belt request: ' + error);
        } finally {
            setSubmitting(false);
        }
    };

    const currentBeltIndex = getCurrentBeltIndex();
    const nextBelt = getNextBelt();

    if (loading) {
        return (
            <div className="w-full pb-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Path to Mastery</h1>

            <div className={styles.ladder}>
                {BELTS.map((belt, index) => {
                    const isAchieved = index <= currentBeltIndex;
                    const isCurrent = index === currentBeltIndex;
                    const hasPending = beltRequests.some(req => 
                        req.requested_belt.toLowerCase() === belt && req.status === 'pending'
                    );

                    const beltColors: Record<string, string> = {
                        white: '#f1f5f9',
                        yellow: '#facc15',
                        orange: '#fb923c',
                        green: '#22c55e',
                        blue: '#3b82f6',
                        purple: '#a855f7',
                        brown: '#78350f',
                        black: '#171717',
                    };

                    return (
                        <div
                            key={belt}
                            className={cn(
                                styles.beltRow,
                                isAchieved && styles.achieved,
                                isCurrent && styles.current,
                                hasPending && styles.pending
                            )}
                        >
                            <div className={styles.beltLabel}>{belt}</div>
                            <div
                                className={styles.beltBar}
                                style={{ backgroundColor: beltColors[belt] }}
                            />
                            {hasPending ? (
                                <Clock size={16} className="text-yellow-500" />
                            ) : isAchieved ? (
                                <Check size={16} className="text-green-500" />
                            ) : (
                                <div className="w-4 h-4" />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Belt Request Section */}
            {nextBelt && !hasPendingRequest() && (
                <div className="px-4 mb-6">
                    <button
                        onClick={() => setShowRequestForm(true)}
                        className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 font-medium hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
                    >
                        <Upload size={18} />
                        Request {nextBelt.charAt(0).toUpperCase() + nextBelt.slice(1)} Belt
                    </button>
                </div>
            )}

            {/* Request Form Modal */}
            {showRequestForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 rounded-xl p-6 w-full max-w-md border border-slate-700">
                        <h3 className="text-xl font-bold text-white mb-4">Request Belt Promotion</h3>
                        
                        <form onSubmit={handleSubmitRequest} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Target Belt
                                </label>
                                <select
                                    value={selectedBelt}
                                    onChange={(e) => setSelectedBelt(e.target.value)}
                                    className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white"
                                    required
                                >
                                    <option value="">Select belt</option>
                                    {BELTS.slice(currentBeltIndex + 1).map(belt => (
                                        <option key={belt} value={belt}>
                                            {belt.charAt(0).toUpperCase() + belt.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Training Video Proof
                                </label>
                                <input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                                    className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-red-500 file:text-white hover:file:bg-red-600"
                                    required
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowRequestForm(false)}
                                    className="flex-1 p-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Request History */}
            {beltRequests.length > 0 && (
                <div className="px-4">
                    <h3 className="text-lg font-bold text-white mb-4">Request History</h3>
                    <div className="space-y-3">
                        {beltRequests.map(request => (
                            <div key={request.id} className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-white capitalize">
                                        {request.requested_belt} Belt
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {request.status === 'pending' && (
                                            <Clock size={16} className="text-yellow-500" />
                                        )}
                                        {request.status === 'approved' && (
                                            <CheckCircle size={16} className="text-green-500" />
                                        )}
                                        {request.status === 'rejected' && (
                                            <XCircle size={16} className="text-red-500" />
                                        )}
                                        <span className="text-sm text-slate-400 capitalize">
                                            {request.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-500">
                                    {new Date(request.created_at).toLocaleDateString()}
                                </div>
                                {request.video_proof_url && (
                                    <div className="text-xs text-blue-400 mt-2">
                                        Video proof submitted
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

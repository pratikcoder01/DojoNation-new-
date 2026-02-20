import React, { useState, useEffect } from 'react';
import { Play, Calendar, CheckCircle, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { TrainingService, ContentService } from '../../services/production';
import type { TrainingSession, Kata, TrainingDrill } from '../types/database';
import styles from './Training.module.css';

type Tab = 'kata' | 'drills' | 'plan';

export const Training: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>('kata');
    const [katas, setKatas] = useState<Kata[]>([]);
    const [drills, setDrills] = useState<TrainingDrill[]>([]);
    const [recentSessions, setRecentSessions] = useState<TrainingSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [sessionForm, setSessionForm] = useState({
        type: 'kata' as const,
        subtype: '',
        duration: 30,
        intensity_level: 5,
        notes: ''
    });

    useEffect(() => {
        if (user) {
            loadTrainingData();
        }
    }, [user, activeTab]);

    const loadTrainingData = async () => {
        if (!user) return;

        try {
            setLoading(true);

            if (activeTab === 'kata') {
                const { data } = await ContentService.getKataLibrary();
                setKatas(data || []);
            } else if (activeTab === 'drills') {
                const { data } = await ContentService.getTrainingDrills();
                setDrills(data || []);
            }

            // Load recent sessions for all tabs
            const { data: sessions } = await TrainingService.getUserTrainingSessions(user.id, 5);
            setRecentSessions(sessions || []);

        } catch (error) {
            console.error('Failed to load training data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStartSession = async (sessionData: any) => {
        if (!user) return;

        try {
            const session = {
                user_id: user.id,
                type: sessionForm.type,
                subtype: sessionData.name || sessionForm.subtype,
                duration: sessionForm.duration,
                intensity_level: sessionForm.intensity_level,
                notes: sessionForm.notes,
                completed: true
            };

            await TrainingService.logTrainingSession(session);
            
            // Refresh recent sessions
            const { data: sessions } = await TrainingService.getUserTrainingSessions(user.id, 5);
            setRecentSessions(sessions || []);

            // Reset form
            setSessionForm({
                type: 'kata',
                subtype: '',
                duration: 30,
                intensity_level: 5,
                notes: ''
            });

        } catch (error) {
            console.error('Failed to start session:', error);
        }
    };

    const formatDuration = (minutes: number) => {
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}min`;
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div>
                <h1 className={styles.title}>Training Hub</h1>
                <div className={styles.tabs}>
                    <div
                        className={`${styles.tab} ${activeTab === 'kata' ? styles.active : ''}`}
                        onClick={() => setActiveTab('kata')}
                    >
                        Kata Library
                    </div>
                    <div
                        className={`${styles.tab} ${activeTab === 'drills' ? styles.active : ''}`}
                        onClick={() => setActiveTab('drills')}
                    >
                        Drills
                    </div>
                    <div
                        className={`${styles.tab} ${activeTab === 'plan' ? styles.active : ''}`}
                        onClick={() => setActiveTab('plan')}
                    >
                        Weekly Plan
                    </div>
                </div>
            </div>

            {activeTab === 'kata' && (
                <div className={styles.section}>
                    <div className={styles.grid}>
                        {katas.map(kata => (
                            <div key={kata.id} className={styles.card}>
                                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center mb-2">
                                    <Play size={16} className="text-red-500" />
                                </div>
                                <div className={styles.cardTitle}>{kata.name}</div>
                                <div className={styles.cardMeta}>
                                    {kata.level} • {formatDuration(kata.duration || 0)}
                                </div>
                                {kata.video_url && (
                                    <button 
                                        className="mt-2 text-xs text-blue-400 hover:text-blue-300"
                                        onClick={() => window.open(kata.video_url, '_blank')}
                                    >
                                        Watch Video
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'drills' && (
                <div className={styles.section}>
                    <div className={styles.grid}>
                        {drills.map(drill => (
                            <div key={drill.id} className={styles.card}>
                                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mb-2">
                                    <CheckCircle size={16} className="text-blue-500" />
                                </div>
                                <div className={styles.cardTitle}>{drill.name}</div>
                                <div className={styles.cardMeta}>
                                    {drill.focus_area} • {drill.reps_sets}
                                </div>
                                {drill.video_url && (
                                    <button 
                                        className="mt-2 text-xs text-blue-400 hover:text-blue-300"
                                        onClick={() => window.open(drill.video_url, '_blank')}
                                    >
                                        Watch Video
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'plan' && (
                <div className="flex flex-col gap-4">
                    {/* Quick Start Session */}
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                        <h3 className="text-white font-bold mb-4">Quick Start Session</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm font-medium text-slate-400">Type</label>
                                <select
                                    value={sessionForm.type}
                                    onChange={(e) => setSessionForm({...sessionForm, type: e.target.value as any})}
                                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                >
                                    <option value="kata">Kata</option>
                                    <option value="drills">Drills</option>
                                    <option value="sparring">Sparring</option>
                                    <option value="conditioning">Conditioning</option>
                                    <option value="meditation">Meditation</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-sm font-medium text-slate-400">Duration (minutes)</label>
                                <input
                                    type="number"
                                    value={sessionForm.duration}
                                    onChange={(e) => setSessionForm({...sessionForm, duration: parseInt(e.target.value) || 30})}
                                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                    min="5"
                                    max="180"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-400">Intensity Level</label>
                                <input
                                    type="range"
                                    value={sessionForm.intensity_level}
                                    onChange={(e) => setSessionForm({...sessionForm, intensity_level: parseInt(e.target.value)})}
                                    className="w-full"
                                    min="1"
                                    max="10"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-1">
                                    <span>Easy</span>
                                    <span>Intense</span>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-400">Notes</label>
                                <textarea
                                    value={sessionForm.notes}
                                    onChange={(e) => setSessionForm({...sessionForm, notes: e.target.value})}
                                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                                    rows={3}
                                    placeholder="Session notes..."
                                />
                            </div>

                            <button
                                onClick={() => handleStartSession(sessionForm)}
                                className="w-full p-3 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                            >
                                <Plus size={18} />
                                Start Session
                            </button>
                        </div>
                    </div>

                    {/* Recent Sessions */}
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                        <h3 className="text-white font-bold mb-4">Recent Sessions</h3>
                        {recentSessions.length === 0 ? (
                            <p className="text-slate-400 text-center py-4">No training sessions yet</p>
                        ) : (
                            <div className="space-y-3">
                                {recentSessions.map(session => (
                                    <div key={session.id} className="p-3 bg-slate-700 rounded border border-slate-600">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-medium text-white capitalize">
                                                    {session.type} {session.subtype && `- ${session.subtype}`}
                                                </div>
                                                <div className="text-sm text-slate-400">
                                                    {formatDuration(session.duration)} • 
                                                    Intensity: {session.intensity_level}/10
                                                </div>
                                                {session.notes && (
                                                    <div className="text-xs text-slate-500 mt-1">{session.notes}</div>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                {new Date(session.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

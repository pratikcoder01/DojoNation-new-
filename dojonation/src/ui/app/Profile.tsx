import React from 'react';
import { User, MapPin, Trophy, Flame } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ProfileService, TrainingService } from '../../services';
import styles from './Profile.module.css';

export const Profile: React.FC = () => {
    const { profile } = useAuth();
    
    if (!profile) {
        return (
            <div className="w-full pb-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="w-full pb-20">
            <div className={styles.header}>
                <div className={styles.avatar}>
                    <User size={48} className="text-slate-400" />
                </div>
                <div className={styles.name}>{profile.full_name}</div>
                <div className={styles.role}>
                    {profile.role === 'sensei' ? 'Karate Sensei' : 
                     profile.role === 'athlete' ? 'Karate Athlete' : 'Karate Student'}
                </div>
                <div className={styles.dojo}>
                    <MapPin size={14} />
                    <span>{profile.karate_style} • {profile.years_training} years</span>
                </div>
            </div>

            <div className={styles.stats}>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>{profile.respect_score}</div>
                    <div className={styles.statLabel}>Respect</div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>{profile.years_training}</div>
                    <div className={styles.statLabel}>Years</div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>{profile.current_belt}</div>
                    <div className={styles.statLabel}>Belt</div>
                </div>
            </div>

            <div className="px-4">
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-black rounded-full border-2 border-slate-600 flex items-center justify-center">
                            <span className="font-bold text-white text-xs capitalize">{profile.current_belt}</span>
                        </div>
                        <div>
                            <div className="font-bold text-white capitalize">{profile.current_belt} Belt</div>
                            <div className="text-xs text-slate-400">{profile.years_training} years of training</div>
                        </div>
                    </div>
                    <button className="text-xs text-red-500 font-bold hover:underline">View History</button>
                </div>

                <h3 className={styles.timelineTitle}>Training Progress</h3>
                <div className="flex flex-col gap-4">
                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                                <Trophy size={14} className="text-yellow-500" />
                            </div>
                            <div className="w-0.5 h-full bg-slate-800 my-2" />
                        </div>
                        <div className="pb-6">
                            <div className="font-bold text-slate-200">Current Rank Achieved</div>
                            <div className="text-xs text-slate-500 mb-1">Belt Promotion • Recently</div>
                            <div className="text-sm text-slate-400">Successfully achieved {profile.current_belt} belt level.</div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
                                <Flame size={14} className="text-red-500" />
                            </div>
                            <div className="w-0.5 h-full bg-slate-800 my-2" />
                        </div>
                        <div className="pb-6">
                            <div className="font-bold text-slate-200">Dedicated Training</div>
                            <div className="text-xs text-slate-500 mb-1">Journey • {profile.years_training} years</div>
                            <div className="text-sm text-slate-400">{profile.years_training} years of consistent karate training in {profile.karate_style}.</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

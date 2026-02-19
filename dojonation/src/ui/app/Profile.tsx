import React from 'react';
import { User, MapPin, Trophy, Flame } from 'lucide-react';
import styles from './Profile.module.css';

export const Profile: React.FC = () => {
    return (
        <div className="w-full pb-20">
            <div className={styles.header}>
                <div className={styles.avatar}>
                    <User size={48} className="text-slate-400" />
                </div>
                <div className={styles.name}>Pratik Nagrale</div>
                <div className={styles.role}>Karate Athlete</div>
                <div className={styles.dojo}>
                    <MapPin size={14} />
                    <span>Cobra Kai Dojo • Los Angeles</span>
                </div>
            </div>

            <div className={styles.stats}>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>12</div>
                    <div className={styles.statLabel}>Tournaments</div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>450</div>
                    <div className={styles.statLabel}>Hours</div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statValue}>5</div>
                    <div className={styles.statLabel}>Gold</div>
                </div>
            </div>

            <div className="px-4">
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-black rounded-full border-2 border-slate-600 flex items-center justify-center">
                            <span className="font-bold text-white text-xs">1st Dan</span>
                        </div>
                        <div>
                            <div className="font-bold text-white">Black Belt</div>
                            <div className="text-xs text-slate-400">Since Dec 2023</div>
                        </div>
                    </div>
                    <button className="text-xs text-red-500 font-bold hover:underline">View History</button>
                </div>

                <h3 className={styles.timelineTitle}>Recent Achievements</h3>
                <div className="flex flex-col gap-4">
                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                                <Trophy size={14} className="text-yellow-500" />
                            </div>
                            <div className="w-0.5 h-full bg-slate-800 my-2" />
                        </div>
                        <div className="pb-6">
                            <div className="font-bold text-slate-200">Gold Medal - Kumite</div>
                            <div className="text-xs text-slate-500 mb-1">Regional Championship • 2 days ago</div>
                            <div className="text-sm text-slate-400">Won first place in the -67kg division.</div>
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
                            <div className="font-bold text-slate-200">7 Day Streak</div>
                            <div className="text-xs text-slate-500 mb-1">Training • 1 week ago</div>
                            <div className="text-sm text-slate-400">Consistent training for 7 days in a row!</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

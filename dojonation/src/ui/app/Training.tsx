import React, { useState } from 'react';
import { Play, Calendar, CheckCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './Training.module.css';

type Tab = 'kata' | 'drills' | 'plan';

const KATAS = [
    { id: 1, name: 'Heian Shodan', level: 'Beginner', duration: '5 min' },
    { id: 2, name: 'Heian Nidan', level: 'Beginner', duration: '6 min' },
    { id: 3, name: 'Tekki Shodan', level: 'Intermediate', duration: '8 min' },
    { id: 4, name: 'Bassai Dai', level: 'Advanced', duration: '12 min' },
];

const DRILLS = [
    { id: 1, name: 'Kizami Zuki', focus: 'Speed', reps: 50 },
    { id: 2, name: 'Mawashi Geri', focus: 'Flexibility', reps: 30 },
    { id: 3, name: 'Footwork Shuttle', focus: 'Agility', reps: '5 sets' },
];

export const Training: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('kata');

    return (
        <div className={styles.container}>
            <div>
                <h1 className={styles.title}>Training Hub</h1>
                <div className={styles.tabs}>
                    <div
                        className={cn(styles.tab, activeTab === 'kata' && styles.active)}
                        onClick={() => setActiveTab('kata')}
                    >
                        Kata Library
                    </div>
                    <div
                        className={cn(styles.tab, activeTab === 'drills' && styles.active)}
                        onClick={() => setActiveTab('drills')}
                    >
                        Drills
                    </div>
                    <div
                        className={cn(styles.tab, activeTab === 'plan' && styles.active)}
                        onClick={() => setActiveTab('plan')}
                    >
                        Weekly Plan
                    </div>
                </div>
            </div>

            {activeTab === 'kata' && (
                <div className={styles.section}>
                    <div className={styles.grid}>
                        {KATAS.map(kata => (
                            <div key={kata.id} className={styles.card}>
                                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center mb-2">
                                    <Play size={16} className="text-red-500" />
                                </div>
                                <div className={styles.cardTitle}>{kata.name}</div>
                                <div className={styles.cardMeta}>{kata.level} • {kata.duration}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'drills' && (
                <div className={styles.section}>
                    <div className={styles.grid}>
                        {DRILLS.map(drill => (
                            <div key={drill.id} className={styles.card}>
                                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mb-2">
                                    <CheckCircle size={16} className="text-blue-500" />
                                </div>
                                <div className={styles.cardTitle}>{drill.name}</div>
                                <div className={styles.cardMeta}>{drill.focus} • {drill.reps}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'plan' && (
                <div className="flex flex-col gap-4">
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-500 rounded-lg text-white font-bold text-center leading-none">
                                <div className="text-xs uppercase">Today</div>
                                <div className="text-xl">19</div>
                            </div>
                            <div>
                                <div className="font-bold text-white">Speed & Agility</div>
                                <div className="text-sm text-slate-400">45 mins • Intermediate</div>
                            </div>
                        </div>
                        <button className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-bold">Start</button>
                    </div>

                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 opacity-75">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-700 rounded-lg text-slate-400 font-bold text-center leading-none">
                                <div className="text-xs uppercase">Wed</div>
                                <div className="text-xl">20</div>
                            </div>
                            <div>
                                <div className="font-bold text-slate-300">Kata Fundamentals</div>
                                <div className="text-sm text-slate-500">60 mins • Basics</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

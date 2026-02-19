import React from 'react';
import { Target, Check } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './BeltTracker.module.css';

const BELTS = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'brown', 'black'];

const REQUIREMENTS = [
    { id: 1, text: 'Complete 50 Classes', completed: true },
    { id: 2, text: 'Master Heian Sandan', completed: false },
    { id: 3, text: 'Win 3 Kumite Matches', completed: false },
    { id: 4, text: 'Sensei Approval', completed: false },
];

export const BeltTracker: React.FC = () => {
    const currentBeltIndex = 3; // Green belt

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Path to Mastery</h1>

            <div className={styles.ladder}>
                {BELTS.map((belt, index) => {
                    const isAchieved = index <= currentBeltIndex;
                    const isCurrent = index === currentBeltIndex;

                    // Simple visual mapping for belt colors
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
                                isCurrent && styles.current
                            )}
                        >
                            <div className={styles.beltLabel}>{belt}</div>
                            <div
                                className={styles.beltBar}
                                style={{ backgroundColor: beltColors[belt] }}
                            />
                            {isAchieved ? (
                                <Check size={16} className="text-green-500" />
                            ) : (
                                <div className="w-4 h-4" />
                            )}
                        </div>
                    );
                })}
            </div>

            <div className={styles.checklist}>
                <div className={styles.checklistTitle}>
                    <Target className="text-red-500" />
                    <span>Next Rank Requirements</span>
                </div>

                {REQUIREMENTS.map(req => (
                    <div key={req.id} className={styles.checkItem}>
                        <div className={cn(styles.checkCircle, req.completed && styles.completed)}>
                            <Check size={14} />
                        </div>
                        <span className={req.completed ? 'text-slate-400 line-through' : 'text-slate-200'}>
                            {req.text}
                        </span>
                    </div>
                ))}

                <div className="mt-6 p-4 bg-slate-900 rounded-lg text-center text-sm text-slate-500">
                    Progress: 25% to Blue Belt
                </div>
            </div>
        </div>
    );
};

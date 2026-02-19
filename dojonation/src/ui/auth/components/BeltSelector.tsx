import React from 'react';
import { cn } from '../../utils/cn';
import styles from './BeltSelector.module.css';

interface BeltSelectorProps {
    label?: string;
    value: string;
    onChange: (belt: string) => void;
}

const BELTS = [
    { id: 'white', name: 'White', class: styles.white },
    { id: 'yellow', name: 'Yellow', class: styles.yellow },
    { id: 'orange', name: 'Orange', class: styles.orange },
    { id: 'green', name: 'Green', class: styles.green },
    { id: 'blue', name: 'Blue', class: styles.blue },
    { id: 'purple', name: 'Purple', class: styles.purple },
    { id: 'brown', name: 'Brown', class: styles.brown },
    { id: 'black', name: 'Black', class: styles.black },
];

export const BeltSelector: React.FC<BeltSelectorProps> = ({ label, value, onChange }) => {
    return (
        <div className={styles.container}>
            {label && <label className={styles.label}>{label}</label>}
            <div className={styles.grid}>
                {BELTS.map((belt) => (
                    <div
                        key={belt.id}
                        className={cn(
                            styles.beltOption,
                            belt.class,
                            value === belt.name && styles.selected
                        )}
                        onClick={() => onChange(belt.name)}
                        title={belt.name}
                    >
                        {/* Optional text or stripe visual */}
                        {value === belt.name && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-white font-bold text-xs">
                                Selected
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {value && <div className="text-center text-sm font-medium mt-1 text-primary">{value} Belt Selected</div>}
        </div>
    );
};

import React from 'react';
import { User, Swords, GraduationCap } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './RoleSelector.module.css';

type Role = 'student' | 'athlete' | 'sensei';

interface RoleSelectorProps {
    value: Role;
    onChange: (role: Role) => void;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ value, onChange }) => {
    const options: { value: Role; label: string; icon: React.ElementType }[] = [
        { value: 'student', label: 'Student', icon: User },
        { value: 'athlete', label: 'Athlete', icon: Swords },
        { value: 'sensei', label: 'Sensei', icon: GraduationCap },
    ];

    return (
        <div className={styles.container}>
            {options.map((option) => (
                <div
                    key={option.value}
                    className={cn(styles.option, value === option.value && styles.selected)}
                    onClick={() => onChange(option.value)}
                >
                    <option.icon className={styles.icon} size={24} />
                    <span className={styles.label}>{option.label}</span>
                </div>
            ))}
        </div>
    );
};

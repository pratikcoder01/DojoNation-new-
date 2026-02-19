import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, Award, MessageCircle, User } from 'lucide-react';
import { cn } from '../utils/cn';
import styles from './BottomNavigation.module.css';

export const BottomNavigation: React.FC = () => {
    const navItems = [
        { label: 'Home', path: '/app/home', icon: Home },
        { label: 'Train', path: '/app/train', icon: Dumbbell },
        { label: 'Rank', path: '/app/belt-tracker', icon: Award },
        { label: 'Messages', path: '/app/messages', icon: MessageCircle },
        { label: 'Profile', path: '/app/profile', icon: User },
    ];

    return (
        <nav className={styles.navContainer}>
            {navItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                        cn(styles.navItem, isActive && styles.active)
                    }
                >
                    <item.icon className={styles.icon} />
                    <span>{item.label}</span>
                </NavLink>
            ))}
        </nav>
    );
};

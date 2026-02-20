import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, Award, MessageCircle, User, Shield } from 'lucide-react';
import { cn } from '../utils/cn';
import { useAuth } from '../auth/AuthProvider';
import { isSensei } from '../utils/roleGuard';
import styles from './BottomNavigation.module.css';

export const BottomNavigation: React.FC = () => {
    const { role } = useAuth();
    
    const navItems = [
        { label: 'Home', path: '/app/home', icon: Home },
        { label: 'Train', path: '/app/train', icon: Dumbbell },
        { label: 'Rank', path: '/app/belt-tracker', icon: Award },
        { label: 'Messages', path: '/app/messages', icon: MessageCircle },
        { label: 'Profile', path: '/app/profile', icon: User },
        { label: 'Sensei Dashboard', path: '/app/sensei', icon: Shield, required: isSensei(role) },
    ];

    return (
        <nav className={styles.navContainer}>
            {navItems.map((item) => {
                // Hide items that require specific roles
                if (item.required && !item.required) {
                    return null;
                }
                
                return (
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
                );
            })}
        </nav>
    );
};

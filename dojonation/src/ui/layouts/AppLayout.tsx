import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from '../navigation/BottomNavigation';
import styles from './AppLayout.module.css';

export const AppLayout: React.FC = () => {
    return (
        <div className={styles.container}>
            <main className={styles.main}>
                <Outlet />
            </main>
            <BottomNavigation />
        </div>
    );
};

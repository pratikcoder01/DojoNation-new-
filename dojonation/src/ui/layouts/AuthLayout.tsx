import React from 'react';
import { Outlet } from 'react-router-dom';
import styles from './AuthLayout.module.css';

export const AuthLayout: React.FC = () => {
    return (
        <div className={styles.container}>
            <div className={styles.brandSection}>
                <h1>DOJONATION</h1>
                <p>Master the Art. Connect with Respect.</p>
            </div>
            <div className={styles.formSection}>
                <div className={styles.content}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

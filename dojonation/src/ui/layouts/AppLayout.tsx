import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { BottomNavigation } from '../navigation/BottomNavigation';
import styles from './AppLayout.module.css';

export const AppLayout: React.FC = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    // Redirect to signin if not authenticated
    React.useEffect(() => {
        if (!loading && !user) {
            navigate('/auth/signin');
        }
    }, [user, loading, navigate]);

    // Show nothing while loading
    if (loading) {
        return null;
    }

    // Don't render if no user
    if (!user) {
        return null;
    }

    return (
        <div className={styles.container}>
            <main className={styles.main}>
                <Outlet />
            </main>
            <BottomNavigation />
        </div>
    );
};

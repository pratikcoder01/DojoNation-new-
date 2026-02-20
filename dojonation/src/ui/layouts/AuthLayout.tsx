import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import styles from './AuthLayout.module.css';

export const AuthLayout: React.FC = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    // Redirect to app if authenticated
    React.useEffect(() => {
        if (!loading && user) {
            navigate('/app/home');
        }
    }, [user, loading, navigate]);

    // Show nothing while loading
    if (loading) {
        return null;
    }

    // Don't render if user is authenticated
    if (user) {
        return null;
    }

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

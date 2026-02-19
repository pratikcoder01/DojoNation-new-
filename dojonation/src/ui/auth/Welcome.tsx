import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import styles from './Welcome.module.css';

export const Welcome: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.container}>
            <div>
                <div className={styles.logo}>DOJONATION</div>
                <p className={styles.tagline}>The Ultimate Karate Platform</p>
            </div>

            <div className={styles.actions}>
                <Button
                    fullWidth
                    size="lg"
                    onClick={() => navigate('/auth/signup/basic')}
                >
                    Begin your Journey
                </Button>
                <Button
                    fullWidth
                    variant="outline"
                    size="lg"
                    onClick={() => navigate('/auth/signin')}
                >
                    Sign In
                </Button>
            </div>
        </div>
    );
};

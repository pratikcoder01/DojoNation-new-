import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { supabase } from '../../lib/supabase';
import styles from './Signin.module.css';

export const Signin: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
        });
        
        if (signInError) {
            setError(signInError.message);
        } else {
            navigate('/app/home');
        }
        
        setIsLoading(false);
    };

    return (
        <div className={styles.container}>
            <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-slate-400">Sign in to continue your training</p>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.inputs}>
                    <Input
                        name="email"
                        placeholder="Email Address"
                        type="email"
                        leftIcon={<Mail size={18} />}
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        name="password"
                        placeholder="Password"
                        type="password"
                        leftIcon={<Lock size={18} />}
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <div className="text-red-500 text-sm text-center">{error}</div>}

                <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
                    Sign In
                </Button>
            </form>

            <div className={styles.footer}>
                Don't have an account?
                <NavLink to="/auth/signup/basic" className={styles.link}>
                    Sign Up
                </NavLink>
            </div>
        </div>
    );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSignup } from './SignupContext';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { RoleSelector } from './components/RoleSelector';
import styles from './SignupBasic.module.css';

export const SignupBasic: React.FC = () => {
    const navigate = useNavigate();
    const { data, updateData } = useSignup();
    const [formData, setFormData] = useState({
        fullName: data.fullName || '',
        email: data.email || '',
        password: data.password || '',
        confirmPassword: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation could go here
        updateData({
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password,
        });
        navigate('/auth/signup/karate');
    };

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
                <p className="text-slate-400">Step 1/4: Basic Details</p>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.section}>
                    <label className={styles.sectionTitle}>I am a...</label>
                    <RoleSelector
                        value={data.role || 'student'}
                        onChange={(role) => updateData({ role })}
                    />
                </div>

                <div className="flex flex-col gap-4">
                    <Input
                        label="Full Name"
                        name="fullName"
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />
                </div>

                <Button type="submit" size="lg" fullWidth>
                    Next: Karate Identity
                </Button>
            </form>
        </div>
    );
};

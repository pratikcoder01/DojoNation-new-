import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSignup } from './SignupContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { BeltSelector } from './components/BeltSelector';

export const SignupKarate: React.FC = () => {
    const navigate = useNavigate();
    const { data, updateData } = useSignup();
    const [formData, setFormData] = useState({
        karateStyle: data.karateStyle || '',
        currentBelt: data.currentBelt || '',
        yearsOfTraining: data.yearsOfTraining?.toString() || '',
        weightClass: data.weightClass || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateData({
            karateStyle: formData.karateStyle,
            currentBelt: formData.currentBelt,
            yearsOfTraining: parseInt(formData.yearsOfTraining),
            weightClass: formData.weightClass,
        });
        navigate('/auth/signup/dojo');
    };

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Karate Identity</h2>
                <p className="text-slate-400">Step 2/4: Your Journey</p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-400">Karate Style</label>
                    <div className="relative">
                        <select
                            name="karateStyle"
                            value={formData.karateStyle}
                            onChange={handleChange}
                            className="w-full h-10 px-4 bg-slate-700 border border-transparent rounded-lg text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none appearance-none"
                            required
                        >
                            <option value="" disabled>Select Style</option>
                            <option value="Shotokan">Shotokan</option>
                            <option value="Goju-Ryu">Goju-Ryu</option>
                            <option value="Wado-Ryu">Wado-Ryu</option>
                            <option value="Shito-Ryu">Shito-Ryu</option>
                            <option value="Kyokushin">Kyokushin</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>

                <BeltSelector
                    label="Current Rank"
                    value={formData.currentBelt}
                    onChange={(belt) => setFormData(prev => ({ ...prev, currentBelt: belt }))}
                />

                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Years Training"
                        name="yearsOfTraining"
                        type="number"
                        placeholder="e.g. 5"
                        value={formData.yearsOfTraining}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Weight Class (kg)"
                        name="weightClass"
                        placeholder="e.g. -67kg"
                        value={formData.weightClass}
                        onChange={handleChange}
                    />
                </div>

                <div className="flex gap-4 mt-2">
                    <Button type="button" variant="ghost" fullWidth onClick={() => navigate(-1)}>
                        Back
                    </Button>
                    <Button type="submit" size="lg" fullWidth disabled={!formData.currentBelt || !formData.karateStyle}>
                        Next: Dojo
                    </Button>
                </div>
            </form>
        </div>
    );
};

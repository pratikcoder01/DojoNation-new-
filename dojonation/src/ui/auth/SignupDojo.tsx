import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSignup } from './SignupContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const SignupDojo: React.FC = () => {
    const navigate = useNavigate();
    const { data, updateData } = useSignup();
    const [formData, setFormData] = useState({
        dojoName: data.dojoName || '',
        senseiName: data.senseiName || '',
        location: data.location || '',
        competitionLevel: data.competitionLevel || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateData(formData);
        navigate('/auth/signup/goals');
    };

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Dojo Details</h2>
                <p className="text-slate-400">Step 3/4: Where do you train?</p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                <Input
                    label="Dojo Name"
                    name="dojoName"
                    placeholder="e.g. Cobra Kai Dojo"
                    value={formData.dojoName}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Head Sensei"
                    name="senseiName"
                    placeholder="e.g. Sensei Johnny"
                    value={formData.senseiName}
                    onChange={handleChange}
                />

                <Input
                    label="Location (City/Country)"
                    name="location"
                    placeholder="e.g. Reseda, CA"
                    value={formData.location}
                    onChange={handleChange}
                    required
                />

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-400">Competition Level</label>
                    <div className="relative">
                        <select
                            name="competitionLevel"
                            value={formData.competitionLevel}
                            onChange={handleChange}
                            className="w-full h-10 px-4 bg-slate-700 border border-transparent rounded-lg text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none appearance-none"
                        >
                            <option value="" disabled>Select Level</option>
                            <option value="Recreational">Recreational (Training only)</option>
                            <option value="Local">Local Competitor</option>
                            <option value="National">National Competitor</option>
                            <option value="International">International / Elite</option>
                        </select>
                    </div>
                </div>

                <div className="flex gap-4 mt-2">
                    <Button type="button" variant="ghost" fullWidth onClick={() => navigate(-1)}>
                        Back
                    </Button>
                    <Button type="submit" size="lg" fullWidth>
                        Next: Goals
                    </Button>
                </div>
            </form>
        </div>
    );
};

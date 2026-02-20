import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSignup } from './SignupContext';
import { useSignupFlow } from './useSignupFlow';
import { Button } from '../components/Button';
import { Check } from 'lucide-react';

const GOALS = [
    'Improve Fitness',
    'Self Defense',
    'Competition / Sport',
    'Mental Discipline',
    'Black Belt Journey',
    'Social Connection',
];

export const SignupGoals: React.FC = () => {
    const navigate = useNavigate();
    const { data, updateData } = useSignup();
    const { createAccount, isLoading, error, clearError } = useSignupFlow();
    const [selectedGoals, setSelectedGoals] = useState<string[]>(data.goals || []);
    const [acceptedCode, setAcceptedCode] = useState(data.acceptCodeOfRespect || false);

    const toggleGoal = (goal: string) => {
        setSelectedGoals(prev =>
            prev.includes(goal)
                ? prev.filter(g => g !== goal)
                : [...prev, goal]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        updateData({ goals: selectedGoals, acceptCodeOfRespect: acceptedCode });

        const { success } = await createAccount();
        
        if (success) {
            navigate('/app/home');
        }
    };

    return (
        <div className="w-full">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Goals & Respect</h2>
                <p className="text-slate-400">Step 4/4: Define your Path</p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>

                <div className="flex flex-col gap-3">
                    <label className="text-sm font-medium text-slate-400 mb-1">Select your primary goals</label>
                    <div className="grid grid-cols-2 gap-3">
                        {GOALS.map(goal => (
                            <div
                                key={goal}
                                onClick={() => toggleGoal(goal)}
                                className={`
                  cursor-pointer p-3 rounded-lg border text-sm font-medium transition-all text-center
                  ${selectedGoals.includes(goal)
                                        ? 'bg-red-500/10 border-red-500 text-red-500'
                                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}
                `}
                            >
                                {goal}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <h3 className="text-white font-bold mb-2 flex items-center gap-2">
                        <span className="text-red-500">⚠</span> Code of Respect
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                        I promise to uphold the true spirit of Karate-Do:
                        <br />• Seek perfection of character
                        <br />• Be faithful
                        <br />• Endeavor
                        <br />• Respect others
                        <br />• Refrain from violent behavior
                    </p>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`
              w-6 h-6 rounded border flex items-center justify-center transition-colors
              ${acceptedCode ? 'bg-red-500 border-red-500' : 'border-slate-500 group-hover:border-slate-400'}
            `}>
                            {acceptedCode && <Check size={14} className="text-white" />}
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={acceptedCode}
                                onChange={e => setAcceptedCode(e.target.checked)}
                            />
                        </div>
                        <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                            I accept the Code of Respect
                        </span>
                    </label>
                </div>

                {error && (
                    <div className="text-red-500 text-sm text-center bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                        {error}
                    </div>
                )}

                <div className="flex gap-4 mt-2">
                    <Button type="button" variant="ghost" fullWidth onClick={() => navigate(-1)}>
                        Back
                    </Button>
                    <Button
                        type="submit"
                        size="lg"
                        fullWidth
                        isLoading={isLoading}
                        disabled={!acceptedCode || selectedGoals.length === 0}
                    >
                        Complete Sign Up
                    </Button>
                </div>
            </form>
        </div>
    );
};

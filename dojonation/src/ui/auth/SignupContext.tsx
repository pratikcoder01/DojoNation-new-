import React, { createContext, useContext, useState, type ReactNode } from 'react';

interface SignupData {
    // Step 1: Basic
    fullName?: string;
    email?: string;
    password?: string;
    role?: 'student' | 'athlete' | 'sensei';

    // Step 2: Karate
    karateStyle?: string;
    currentBelt?: string;
    yearsOfTraining?: number;
    weightClass?: string;

    // Step 3: Dojo
    dojoName?: string;
    senseiName?: string;
    location?: string;
    competitionLevel?: string;

    // Step 4: Goals
    goals?: string[];
    acceptCodeOfRespect?: boolean;
}

interface SignupContextType {
    data: SignupData;
    updateData: (updates: Partial<SignupData>) => void;
}

const SignupContext = createContext<SignupContextType | undefined>(undefined);

export const SignupProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [data, setData] = useState<SignupData>({
        role: 'student',
        goals: [],
        acceptCodeOfRespect: false,
    });

    const updateData = (updates: Partial<SignupData>) => {
        setData((prev) => ({ ...prev, ...updates }));
    };

    return (
        <SignupContext.Provider value={{ data, updateData }}>
            {children}
        </SignupContext.Provider>
    );
};

export const useSignup = () => {
    const context = useContext(SignupContext);
    if (!context) {
        throw new Error('useSignup must be used within a SignupProvider');
    }
    return context;
};

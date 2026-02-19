import React from 'react';


interface CardProps {
    children: React.ReactNode;
    className?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({ children, className, padding = 'md' }) => {
    // Simple styling via CSS Variables mapped in style object
    const style: React.CSSProperties = {
        backgroundColor: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        padding: padding === 'none' ? '0' : `var(--spacing-${padding})`,
        border: '1px solid var(--color-bg-input)',
    };

    return (
        <div style={style} className={className}>
            {children}
        </div>
    );
};

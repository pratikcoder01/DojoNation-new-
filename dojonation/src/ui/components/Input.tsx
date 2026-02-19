import React, { type InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../utils/cn';
import styles from './Input.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, helperText, leftIcon, rightIcon, ...props }, ref) => {
        return (
            <div className={cn(styles.container, className)}>
                {label && <label className={styles.label}>{label}</label>}
                <div className={styles.inputWrapper}>
                    {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}
                    <input
                        ref={ref}
                        className={cn(
                            styles.input,
                            error && styles.error,
                            leftIcon && styles.hasLeftIcon,
                            rightIcon && styles.hasRightIcon
                        )}
                        {...props}
                    />
                    {rightIcon && <span className={styles.rightIcon}>{rightIcon}</span>}
                </div>
                {error ? (
                    <span className={styles.errorText}>{error}</span>
                ) : helperText ? (
                    <span className={styles.helperText}>{helperText}</span>
                ) : null}
            </div>
        );
    }
);

Input.displayName = 'Input';

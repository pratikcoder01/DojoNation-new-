import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { MessageService } from '../../services/production';
import type { Message } from '../types/database';
import styles from './Messages.module.css';

interface MessageWithProfile extends Message {
  profiles?: {
    full_name: string;
    avatar_url?: string;
    current_belt: string;
  };
}

export const Messages: React.FC = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<MessageWithProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            loadMessages();
        }
    }, [user]);

    const loadMessages = async () => {
        if (!user) return;

        try {
            setLoading(true);
            const { data, error } = await MessageService.getUserMessages(user.id);
            
            if (error) {
                setError(error.message);
            } else if (data) {
                setMessages(data);
            }
        } catch (err) {
            setError('Failed to load messages');
        } finally {
            setLoading(false);
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        
        if (diffInHours < 1) return 'Just now';
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInHours < 48) return 'Yesterday';
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getBeltColor = (belt: string) => {
        const beltColors: Record<string, string> = {
            white: '#f1f5f9',
            yellow: '#facc15',
            orange: '#fb923c',
            green: '#22c55e',
            blue: '#3b82f6',
            purple: '#a855f7',
            brown: '#78350f',
            black: '#171717',
        };
        return beltColors[belt.toLowerCase()] || '#6b7280';
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className="p-4 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-white">Messages</h1>
                </div>
                <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className="p-4 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-white">Messages</h1>
                </div>
                <div className="p-4 text-center text-red-500">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className="p-4 border-b border-slate-800">
                <h1 className="text-xl font-bold text-white">Messages</h1>
            </div>

            {messages.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                    <div className="mb-4">
                        <svg className="w-16 h-16 mx-auto text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <p>No messages yet</p>
                    <p className="text-sm mt-2">Start connecting with your dojo members!</p>
                </div>
            ) : (
                <div className={styles.chatList}>
                    {messages.map(message => (
                        <div key={message.id} className={styles.chatItem}>
                            <div className={styles.avatar}>
                                {message.profiles?.avatar_url ? (
                                    <img 
                                        src={message.profiles.avatar_url} 
                                        alt={message.profiles.full_name}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    <div 
                                        className="w-full h-full rounded-full flex items-center justify-center text-xs font-bold"
                                        style={{ backgroundColor: getBeltColor(message.profiles?.current_belt || 'white') }}
                                    >
                                        {message.profiles?.current_belt?.charAt(0).toUpperCase() || 'W'}
                                    </div>
                                )}
                                {/* Online indicator - could be based on last_active */}
                                {false && <div className={styles.onlineIndicator} />}
                            </div>

                            <div className={styles.chatInfo}>
                                <div className={styles.chatName}>
                                    {message.profiles?.full_name || 'Unknown User'}
                                    <span className={styles.chatTime}>
                                        {formatTimeAgo(message.created_at)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center mt-1">
                                    <div className={styles.lastMessage}>
                                        {message.message_type === 'text' ? (
                                            message.content.length > 50 
                                                ? message.content.substring(0, 50) + '...'
                                                : message.content
                                        ) : (
                                            <span className="flex items-center gap-1">
                                                {message.message_type === 'image' && '📷 Image'}
                                                {message.message_type === 'video' && '🎥 Video'}
                                                {message.message_type === 'file' && '📎 File'}
                                            </span>
                                        )}
                                    </div>
                                    {!message.is_read && message.receiver_id === user?.id && (
                                        <div className={styles.unreadCount}>1</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

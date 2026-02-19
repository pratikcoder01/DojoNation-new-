import React from 'react';
import styles from './Messages.module.css';

const CHATS = [
    { id: 1, name: 'Sensei Johnny', lastMessage: 'Sweep the leg!', time: '10:30 AM', unread: 2, online: true },
    { id: 2, name: 'Daniel LaRusso', lastMessage: 'Focus. Balance.', time: 'Yesterday', unread: 0, online: false },
    { id: 3, name: 'Dojo Group', lastMessage: 'Tournament this weekend!', time: 'Mon', unread: 5, online: true },
];

export const Messages: React.FC = () => {
    return (
        <div className={styles.container}>
            <div className="p-4 border-b border-slate-800">
                <h1 className="text-xl font-bold text-white">Messages</h1>
            </div>

            <div className={styles.chatList}>
                {CHATS.map(chat => (
                    <div key={chat.id} className={styles.chatItem}>
                        <div className={styles.avatar}>
                            {/* Avatar Img Placeholder */}
                            {chat.online && <div className={styles.onlineIndicator} />}
                        </div>

                        <div className={styles.chatInfo}>
                            <div className={styles.chatName}>
                                {chat.name}
                                <span className={styles.chatTime}>{chat.time}</span>
                            </div>
                            <div className="flex justify-between items-center mt-1">
                                <div className={styles.lastMessage}>{chat.lastMessage}</div>
                                {chat.unread > 0 && (
                                    <div className={styles.unreadCount}>{chat.unread}</div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

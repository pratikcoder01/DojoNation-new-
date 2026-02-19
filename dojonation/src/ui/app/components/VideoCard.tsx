import React, { useState } from 'react';
import { User, Play, Heart, MessageCircle, Share2, Bookmark } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './VideoCard.module.css';

interface VideoCardProps {
    userName: string;
    beltColor: string;
    dojoName: string;
    timeAgo: string;
    description: string;
    likes: number;
    comments: number;
}

export const VideoCard: React.FC<VideoCardProps> = ({
    userName,
    beltColor,
    dojoName,
    timeAgo,
    description,
    likes: initialLikes,
    comments,
}) => {
    const [liked, setLiked] = useState(false);
    const [likes, setLikes] = useState(initialLikes);

    const handleLike = () => {
        if (liked) {
            setLikes(prev => prev - 1);
        } else {
            setLikes(prev => prev + 1);
        }
        setLiked(!liked);
    };

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <div className={styles.avatar}>
                    <User size={20} />
                </div>
                <div className={styles.userInfo}>
                    <span className={styles.userName}>{userName}</span>
                    <span className={styles.userMeta}>
                        <span className="capitalize">{beltColor} Belt</span> • {dojoName} • {timeAgo}
                    </span>
                </div>
            </div>

            <div className={styles.description}>
                {description}
            </div>

            <div className={styles.videoContainer}>
                {/* Placeholder for video thumbnail/player */}
                <div className={styles.playButton}>
                    <Play size={24} fill="white" />
                </div>
            </div>

            <div className={styles.actions}>
                <button
                    className={cn(styles.actionButton, liked && styles.liked)}
                    onClick={handleLike}
                >
                    <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
                    <span>{likes} Respect</span>
                </button>

                <button className={styles.actionButton}>
                    <MessageCircle size={20} />
                    <span>{comments} Feedback</span>
                </button>

                <div className="flex-1" /> {/* Spacer */}

                <button className={styles.actionButton}>
                    <Bookmark size={20} />
                </button>

                <button className={styles.actionButton}>
                    <Share2 size={20} />
                </button>
            </div>
        </div>
    );
};

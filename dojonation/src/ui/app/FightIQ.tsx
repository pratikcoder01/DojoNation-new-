import React, { useState } from 'react';
import { Upload, Activity, AlertCircle } from 'lucide-react';
import { Button } from '../components/Button';
import styles from './FightIQ.module.css';

export const FightIQ: React.FC = () => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [hasVideo, setHasVideo] = useState(false);

    const handleUpload = () => {
        // Simulating upload
        setIsAnalyzing(true);
        setTimeout(() => {
            setIsAnalyzing(false);
            setHasVideo(true);
        }, 2000);
    };

    if (!hasVideo) {
        return (
            <div className="h-full flex flex-col p-4">
                <h1 className="text-xl font-bold text-white mb-2">Fight IQ Analysis</h1>
                <p className="text-sm text-slate-400 mb-6">Upload your sparring footage for AI breakdown.</p>

                <div className={styles.uploadSection} onClick={handleUpload}>
                    {isAnalyzing ? (
                        <div className="flex flex-col items-center gap-4 animate-pulse">
                            <Activity size={48} className="text-red-500" />
                            <span>Processing Biomechanics...</span>
                        </div>
                    ) : (
                        <>
                            <Upload size={48} />
                            <span className="font-medium">Tap to Upload Video</span>
                            <span className="text-xs">Supports MP4, MOV (Max 50MB)</span>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.analysisView}>
            {/* Mock Video Background */}
            <div className="absolute inset-0 bg-slate-900 flex items-center justify-center overflow-hidden">
                {/* In real app, this is <video> */}
                <img
                    src="https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=2072&auto=format&fit=crop"
                    alt="Karate Kick"
                    className="w-full h-full object-cover opacity-60"
                />
            </div>

            {/* AI Overlay Layer */}
            <div className={styles.overlay}>
                {/* Mock Skeleton Points */}
                <div className={styles.skeletonPoint} style={{ top: '40%', left: '50%' }} /> {/* Head */}
                <div className={styles.skeletonPoint} style={{ top: '55%', left: '45%' }} /> {/* Hip */}
                <div className={styles.skeletonPoint} style={{ top: '80%', left: '60%' }} /> {/* Foot */}

                <div className={styles.skeletonLine} style={{ top: '40%', left: '50%', width: '100px', transform: 'rotate(110deg)', transformOrigin: 'top left' }} />

                <div className={styles.metricBadge}>
                    <div className="text-xs text-slate-400">Kick Velocity</div>
                    <div className="text-xl font-bold text-green-400">8.5 m/s</div>
                </div>
            </div>

            <div className={styles.feedbackPanel}>
                <div className="flex items-start gap-3 mb-4">
                    <AlertCircle className="text-yellow-500 mt-1" size={20} />
                    <div>
                        <div className="font-bold text-white">Hip Rotation Alert</div>
                        <div className="text-sm text-slate-300">Your hip rotation is incomplete (45°). Rotate to 90° for maximum power generation in Mawashi Geri.</div>
                    </div>
                </div>

                <Button fullWidth onClick={() => setHasVideo(false)}>Analyze New Video</Button>
            </div>
        </div>
    );
};

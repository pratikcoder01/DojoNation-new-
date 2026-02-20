import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, TrendingUp, Clock, Heart, Play, MoreHorizontal, Users, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { VideoService, ProfileService, RespectService } from '../../../services/production';
import type { TrainingVideo, Profile as ProfileType } from '../types/database';
import styles from './HomeEnhanced.module.css';

interface VideoWithProfile extends TrainingVideo {
  profiles?: {
    full_name: string;
    avatar_url?: string;
    current_belt: string;
    respect_score: number;
    dojo_name?: string;
  };
  respectGiven?: boolean;
}

interface FilterOptions {
  type: 'all' | 'kata' | 'drills' | 'sparring' | 'conditioning';
  visibility: 'all' | 'public' | 'dojo';
  sortBy: 'recent' | 'popular' | 'respect';
}

export const HomeEnhanced: React.FC = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<VideoWithProfile[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<VideoWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<FilterOptions>({
    type: 'all',
    visibility: 'all',
    sortBy: 'recent'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoWithProfile | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  // Intersection Observer for infinite scroll
  const lastVideoRef = useRef<string | null>(null);

  const loadVideos = useCallback(async (reset = false) => {
    if (!user) return;

    try {
      setLoading(true);
      setError('');

      let response;
      if (filters.type === 'all') {
        response = await VideoService.getPublicVideos(20);
      } else if (filters.visibility === 'dojo' && user.user_metadata?.dojo_id) {
        response = await VideoService.getDojoVideos(user.user_metadata.dojo_id, 20);
      } else {
        response = { data: [], error: null };
      }

      if (response.error) {
        setError(response.error.message);
        return;
      }

      let enrichedVideos = response.data?.map(video => ({
        ...video,
        profiles: video.profiles,
        userName: video.profiles?.full_name || 'Unknown User',
        beltColor: video.profiles?.current_belt || 'white',
        dojoName: video.profiles?.dojo_name || 'Independent',
        timeAgo: formatTimeAgo(video.created_at),
        description: video.description || 'Training session',
        likes: video.respect_count,
        comments: 0, // Could be implemented later
        respectGiven: false
      })) || [];

      // Apply filters
      if (filters.type !== 'all') {
        enrichedVideos = enrichedVideos.filter(video => {
          if (filters.type === 'kata') return video.training_type === 'kata';
          if (filters.type === 'drills') return video.training_type === 'drills';
          if (filters.type === 'sparring') return video.training_type === 'sparring';
          if (filters.type === 'conditioning') return video.training_type === 'conditioning';
          return true;
        });
      }

      // Apply sorting
      enrichedVideos.sort((a, b) => {
        if (filters.sortBy === 'recent') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        } else if (filters.sortBy === 'popular') {
          return b.view_count - a.view_count;
        } else if (filters.sortBy === 'respect') {
          return b.respect_count - a.respect_count;
        }
        return 0;
      });

      // Apply search
      if (searchQuery) {
        enrichedVideos = enrichedVideos.filter(video =>
          video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          video.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          video.userName.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setVideos(enrichedVideos);
      setFilteredVideos(enrichedVideos);
    } catch (err) {
      setError('Failed to load videos');
    } finally {
      setLoading(false);
    }
  }, [user, filters, searchQuery]);

  // Initial load
  useEffect(() => {
    loadVideos();
  }, []);

  // Infinite scroll with Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      async (entries) => {
        const lastEntry = entries[entries.length - 1];
        if (lastEntry?.isIntersecting && lastVideoRef.current) {
          await loadVideos();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [loading]);

  const handleRespect = async (videoId: string, videoOwnerId: string) => {
    if (!user || user.id === videoOwnerId) return;

    try {
      await RespectService.giveRespect(videoId, user.id, videoOwnerId);
      
      // Update local state
      setVideos(prev => prev.map(video =>
        video.id === videoId
          ? { ...video, respect_count: video.respect_count + 1, respectGiven: true }
          : video
      ));
    } catch (error) {
      console.error('Failed to give respect:', error);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  const getBeltColor = (belt: string) => {
    const beltColors: Record<string, string> = {
      white: '#f8fafc',
      yellow: '#facc15',
      orange: '#fb923c',
      green: '#22c55e',
      blue: '#3b82f6',
      purple: '#a855f7',
      brown: '#78350f',
      black: '#111827'
    };
    return beltColors[belt.toLowerCase()] || '#6b7280';
  };

  const activeFilterCount = filters.type !== 'all' ? 1 : 0;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingState}>
          <div className={styles.loadingSpinner} />
          <div className={styles.loadingText}>
            <h3>Loading training feed...</h3>
            <p>Discover amazing karate content from the community</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <h1 className={styles.title}>
              Training Feed
              {activeFilterCount > 0 && (
                <span className={styles.activeFilterIndicator}>
                  {filters.type}
                </span>
              )}
            </h1>
            <p className={styles.subtitle}>
              Discover techniques and training from the community
            </p>
          </div>
          
          <div className={styles.headerRight}>
            {/* Search */}
            <div className={styles.searchContainer}>
              <div className={styles.searchInputWrapper}>
                <Search className={styles.searchIcon} size={20} />
                <input
                  type="text"
                  placeholder="Search videos, users, or techniques..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
            </div>
            
            {/* Filters */}
            <div className={styles.filterContainer}>
              <button
                className={`${styles.filterButton} ${showFilters ? styles.active : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={18} />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className={styles.filterBadge}>{activeFilterCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Filters Panel */}
      {showFilters && (
        <div className={styles.filtersOverlay}>
          <div className={styles.filtersContent}>
            <div className={styles.filtersHeader}>
              <h3>Filter Videos</h3>
              <button
                onClick={() => setShowFilters(false)}
                className={styles.closeButton}
              >
                ×
              </button>
            </div>
            
            <div className={styles.filtersBody}>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Type</label>
                <div className={styles.filterOptions}>
                  {['all', 'kata', 'drills', 'sparring', 'conditioning'].map(type => (
                    <button
                      key={type}
                      className={`${styles.filterOption} ${filters.type === type ? styles.active : ''}`}
                      onClick={() => {
                        setFilters({ ...filters, type: type as any });
                        loadVideos(true);
                      }}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Visibility</label>
                <div className={styles.filterOptions}>
                  {['all', 'public', 'dojo'].map(visibility => (
                    <button
                      key={visibility}
                      className={`${styles.filterOption} ${filters.visibility === visibility ? styles.active : ''}`}
                      onClick={() => {
                        setFilters({ ...filters, visibility: visibility as any });
                        loadVideos(true);
                      }}
                    >
                      {visibility.charAt(0).toUpperCase() + visibility.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Sort By</label>
                <div className={styles.filterOptions}>
                  {['recent', 'popular', 'respect'].map(sortBy => (
                    <button
                      key={sortBy}
                      className={`${styles.filterOption} ${filters.sortBy === sortBy ? styles.active : ''}`}
                      onClick={() => {
                        setFilters({ ...filters, sortBy: sortBy as any });
                        loadVideos(true);
                      }}
                    >
                      {sortBy === 'recent' && '⏰ Recent'}
                      {sortBy === 'popular' && '🔥 Popular'}
                      {sortBy === 'respect' && '👊 Most Respected'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Bar */}
      <div className={styles.statsBar}>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <TrendingUp size={20} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{videos.length}</div>
            <div className={styles.statLabel}>Videos</div>
          </div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <Users size={20} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {new Set(videos.map(v => v.profiles?.full_name)).size}
            </div>
            <div className={styles.statLabel}>Practitioners</div>
          </div>
        </div>
      </div>

      {/* Video Grid */}
      {error && (
        <div className={styles.errorState}>
          <div className={styles.errorIcon}>⚠️</div>
          <h3>Unable to load videos</h3>
          <p>{error}</p>
          <button onClick={() => loadVideos()} className={styles.retryButton}>
            Try Again
          </button>
        </div>
      )}

      {filteredVideos.length === 0 && !loading && !error ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Play size={64} />
          </div>
          <h3>No videos found</h3>
          <p>
            {searchQuery 
              ? `No results for "${searchQuery}"`
              : 'No videos match your current filters'
            }
          </p>
          <button onClick={() => {
            setFilters({ type: 'all', visibility: 'all', sortBy: 'recent' });
            loadVideos(true);
          }} className={styles.clearFiltersButton}>
            Clear Filters
          </button>
        </div>
      )}

      <div className={styles.videoGrid} ref={observerTarget}>
        {filteredVideos.map((video, index) => (
          <div
            key={video.id}
            className={styles.videoCard}
            onClick={() => setSelectedVideo(video)}
          >
            <div className={styles.videoThumbnail}>
              <img
                src={video.thumbnail_url || '/api/placeholder/video.jpg'}
                alt={video.title}
                className={styles.thumbnailImage}
                loading="lazy"
              />
              <div className={styles.videoDuration}>
                {video.duration ? `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}` : '--:--'}
              </div>
              <div className={styles.playOverlay}>
                <Play size={24} className={styles.playIcon} />
              </div>
            </div>
            
            <div className={styles.videoContent}>
              <div className={styles.videoHeader}>
                <div className={styles.videoUserInfo}>
                  <div className={styles.userAvatar}>
                    {video.profiles?.avatar_url ? (
                      <img
                        src={video.profiles.avatar_url}
                        alt={video.userName}
                        className={styles.avatarImage}
                      />
                    ) : (
                      <div
                        className={styles.avatarPlaceholder}
                        style={{ backgroundColor: getBeltColor(video.profiles?.current_belt || 'white') }}
                      >
                        {video.profiles?.current_belt?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className={styles.userDetails}>
                    <div className={styles.userName}>{video.userName}</div>
                    <div className={styles.userMeta}>
                      <span className={styles.userBelt} style={{ color: getBeltColor(video.profiles?.current_belt || 'white') }}>
                        {video.profiles?.current_belt} Belt
                      </span>
                      <span className={styles.userDojo}>
                        {video.dojoName}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button className={styles.moreButton}>
                  <MoreHorizontal size={16} />
                </button>
              </div>
              
              <h3 className={styles.videoTitle}>{video.title}</h3>
              <p className={styles.videoDescription}>
                {video.description?.length > 120 
                  ? video.description.substring(0, 120) + '...'
                  : video.description || 'No description available'
                }
              </p>
              
              <div className={styles.videoStats}>
                <div className={styles.stat}>
                  <Clock size={14} />
                  <span>{formatTimeAgo(video.created_at)}</span>
                </div>
                <div className={styles.stat}>
                  <Heart size={14} />
                  <span>{video.respect_count}</span>
                </div>
                <div className={styles.stat}>
                  <MapPin size={14} />
                  <span>{video.dojoName}</span>
                </div>
              </div>
              
              <div className={styles.videoActions}>
                <button
                  className={`${styles.actionButton} ${video.respectGiven ? styles.respectGiven : ''}`}
                  onClick={() => handleRespect(video.id, video.user_id)}
                  disabled={video.respectGiven}
                >
                  <Heart size={16} className={video.respectGiven ? styles.filled : ''} />
                  <span>{video.respect_count}</span>
                </button>
                <button className={styles.actionButton}>
                  <Play size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {/* Loading indicator for infinite scroll */}
        {loading && (
          <div className={styles.loadingMore}>
            <div className={styles.loadingSpinner} />
          </div>
        )}
      </div>

      {/* Video Modal */}
      {selectedVideo && videoModalOpen && (
        <div className={styles.videoModal} onClick={() => setVideoModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>{selectedVideo.title}</h3>
              <button
                onClick={() => setVideoModalOpen(false)}
                className={styles.closeButton}
              >
                ×
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.modalVideo}>
                <video
                  controls
                  autoPlay
                  src={selectedVideo.video_url}
                  className={styles.videoPlayer}
                />
              </div>
              
              <div className={styles.modalInfo}>
                <div className={styles.modalUser}>
                  <div className={styles.modalAvatar}>
                    {selectedVideo.profiles?.avatar_url ? (
                      <img
                        src={selectedVideo.profiles.avatar_url}
                        alt={selectedVideo.userName}
                        className={styles.modalAvatarImage}
                      />
                    ) : (
                      <div
                        className={styles.modalAvatarPlaceholder}
                        style={{ backgroundColor: getBeltColor(selectedVideo.profiles?.current_belt || 'white') }}
                      >
                        {selectedVideo.profiles?.current_belt?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className={styles.modalUserDetails}>
                    <div className={styles.modalUserName}>{selectedVideo.userName}</div>
                    <div className={styles.modalUserMeta}>
                      <span className={styles.modalUserBelt} style={{ color: getBeltColor(selectedVideo.profiles?.current_belt || 'white') }}>
                        {selectedVideo.profiles?.current_belt} Belt
                      </span>
                      <span className={styles.modalUserDojo}>
                        {selectedVideo.dojoName}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className={styles.modalDescription}>
                  <p>{selectedVideo.description}</p>
                </div>
                
                <div className={styles.modalStats}>
                  <div className={styles.modalStat}>
                    <Calendar size={16} />
                    <span>{formatTimeAgo(selectedVideo.created_at)}</span>
                  </div>
                  <div className={styles.modalStat}>
                    <Heart size={16} />
                    <span>{selectedVideo.respect_count}</span>
                  </div>
                  <div className={styles.modalStat}>
                    <MapPin size={16} />
                    <span>{selectedVideo.dojoName}</span>
                  </div>
                </div>
                
                <div className={styles.modalActions}>
                  <button className={styles.actionButton}>
                    <Heart size={20} />
                    Give Respect
                  </button>
                  <button className={styles.actionButton}>
                    <Play size={20} />
                    Watch Full Video
                  </button>
                  <button className={styles.actionButton}>
                    <Users size={20} />
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

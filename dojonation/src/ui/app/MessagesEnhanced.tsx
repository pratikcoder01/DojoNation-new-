import React, { useState, useRef, useEffect } from 'react';
import { Search, MoreVertical, Send, Paperclip, Phone, Video, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { MessageService } from '../../../services/production';
import type { Message, Profile as ProfileType } from '../types/database';
import styles from './MessagesEnhanced.module.css';

interface MessageWithProfile extends Message {
  profiles?: {
    full_name: string;
    avatar_url?: string;
    current_belt: string;
  };
}

interface Conversation {
  id: string;
  participant: ProfileType;
  lastMessage: MessageWithProfile;
  unreadCount: number;
  isOnline: boolean;
  isTyping: boolean;
}

export const MessagesEnhanced: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageWithProfile[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
    }
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await MessageService.getUserMessages(user!.id);
      
      if (error) {
        setError(error.message);
        return;
      }

      // Group messages by conversation
      const conversationMap = new Map<string, Conversation>();
      
      data?.forEach(message => {
        const otherUserId = message.sender_id === user!.id ? message.receiver_id : message.sender_id;
        
        if (!otherUserId) return; // Skip group messages for now
        
        if (!conversationMap.has(otherUserId)) {
          conversationMap.set(otherUserId, {
            id: otherUserId,
            participant: message.profiles as ProfileType || {
              full_name: 'Unknown User',
              current_belt: 'white'
            },
            lastMessage: message,
            unreadCount: 0,
            isOnline: false,
            isTyping: false
          });
        }
        
        const conversation = conversationMap.get(otherUserId)!;
        if (message.created_at > conversation.lastMessage.created_at) {
          conversation.lastMessage = message;
        }
        
        if (!message.is_read && message.receiver_id === user!.id) {
          conversation.unreadCount++;
        }
      });

      setConversations(Array.from(conversationMap.values()));
    } catch (err) {
      setError('Failed to load conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const { data, error } = await MessageService.getUserMessages(user!.id);
      
      if (error) {
        setError(error.message);
        return;
      }

      const conversationMessages = data?.filter(
        msg => (msg.sender_id === conversationId || msg.receiver_id === conversationId)
      ) || [];

      setMessages(conversationMessages);
      
      // Mark messages as read
      const unreadMessageIds = conversationMessages
        .filter(msg => !msg.is_read && msg.receiver_id === user!.id)
        .map(msg => msg.id);

      if (unreadMessageIds.length > 0) {
        await MessageService.markAsRead(unreadMessageIds, user!.id);
      }
    } catch (err) {
      setError('Failed to load messages');
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const messageData = {
        sender_id: user!.id,
        receiver_id: selectedConversation,
        content: newMessage.trim(),
        message_type: 'text'
      };

      const { data, error } = await MessageService.sendMessage(messageData);
      
      if (error) {
        setError(error.message);
        return;
      }

      if (data) {
        setMessages(prev => [...prev, data]);
        setNewMessage('');
        setIsTyping(false);
      }
    } catch (err) {
      setError('Failed to send message');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedConversation) return;

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sender_id', user!.id);
      formData.append('receiver_id', selectedConversation);
      formData.append('message_type', 'file');

      // Upload file and get URL
      const response = await fetch('/api/upload-message-file', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.error) {
        setError(result.error);
        return;
      }

      const messageData = {
        sender_id: user!.id,
        receiver_id: selectedConversation,
        content: `Shared a file: ${file.name}`,
        message_type: 'file',
        attachment_url: result.url
      };

      const { data, error } = await MessageService.sendMessage(messageData);
      
      if (error) {
        setError(error.message);
      } else if (data) {
        setMessages(prev => [...prev, data]);
      }
    } catch (err) {
      setError('Failed to upload file');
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

  const filteredConversations = conversations.filter(conv =>
    conv.participant.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedConv = conversations.find(conv => conv.id === selectedConversation);

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingState}>
          <div className={styles.loadingSpinner} />
          <p>Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Messages</h1>
          <div className={styles.headerActions}>
            <button
              className={styles.searchButton}
              onClick={() => setShowSearch(!showSearch)}
            >
              <Search size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      {showSearch && (
        <div className={styles.searchOverlay}>
          <div className={styles.searchContent}>
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
              autoFocus
            />
            <button
              onClick={() => setShowSearch(false)}
              className={styles.searchClose}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <div className={styles.content}>
        {/* Conversations List */}
        {!selectedConversation && (
          <div className={styles.conversationsList}>
            <div className={styles.conversationsHeader}>
              <h2 className={styles.conversationsTitle}>All Conversations</h2>
              <span className={styles.conversationsCount}>{conversations.length}</span>
            </div>
            
            {filteredConversations.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                  <Phone size={48} />
                </div>
                <h3 className={styles.emptyTitle}>No conversations yet</h3>
                <p className={styles.emptyDescription}>
                  Start connecting with dojo members and other karate practitioners
                </p>
              </div>
            ) : (
              <div className={styles.conversationItems}>
                {filteredConversations.map(conversation => (
                  <div
                    key={conversation.id}
                    className={`${styles.conversationItem} ${
                      selectedConversation === conversation.id ? styles.active : ''
                    }`}
                    onClick={() => setSelectedConversation(conversation.id)}
                  >
                    <div className={styles.conversationAvatar}>
                      {conversation.participant.avatar_url ? (
                        <img
                          src={conversation.participant.avatar_url}
                          alt={conversation.participant.full_name}
                          className={styles.avatarImage}
                        />
                      ) : (
                        <div
                          className={styles.avatarPlaceholder}
                          style={{ backgroundColor: getBeltColor(conversation.participant.current_belt) }}
                        >
                          {conversation.participant.current_belt?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {conversation.isOnline && (
                        <div className={styles.onlineIndicator} />
                      )}
                      {conversation.isTyping && (
                        <div className={styles.typingIndicator}>
                          <span>...</span>
                        </div>
                      )}
                    </div>
                    
                    <div className={styles.conversationContent}>
                      <div className={styles.conversationName}>
                        {conversation.participant.full_name}
                      </div>
                      <div className={styles.conversationMessage}>
                        {conversation.lastMessage.message_type === 'text' ? (
                          conversation.lastMessage.content.length > 50
                            ? conversation.lastMessage.content.substring(0, 50) + '...'
                            : conversation.lastMessage.content
                        ) : (
                          <span className={styles.messageTypeIndicator}>
                            {conversation.lastMessage.message_type === 'image' && '📷 Photo'}
                            {conversation.lastMessage.message_type === 'video' && '🎥 Video'}
                            {conversation.lastMessage.message_type === 'file' && '📎 File'}
                          </span>
                        )}
                      </div>
                      <div className={styles.conversationMeta}>
                        <span className={styles.conversationTime}>
                          {formatTimeAgo(conversation.lastMessage.created_at)}
                        </span>
                        {conversation.unreadCount > 0 && (
                          <span className={styles.unreadBadge}>
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Interface */}
        {selectedConversation && selectedConv && (
          <div className={styles.chatInterface}>
            {/* Chat Header */}
            <div className={styles.chatHeader}>
              <div className={styles.chatParticipant}>
                <div className={styles.participantAvatar}>
                  {selectedConv.participant.avatar_url ? (
                    <img
                      src={selectedConv.participant.avatar_url}
                      alt={selectedConv.participant.full_name}
                      className={styles.avatarImage}
                    />
                  ) : (
                    <div
                      className={styles.avatarPlaceholder}
                      style={{ backgroundColor: getBeltColor(selectedConv.participant.current_belt) }}
                    >
                      {selectedConv.participant.current_belt?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className={styles.participantInfo}>
                  <div className={styles.participantName}>
                    {selectedConv.participant.full_name}
                  </div>
                  <div className={styles.participantStatus}>
                    <span className={styles.participantBelt}>
                      {selectedConv.participant.current_belt} Belt
                    </span>
                    {selectedConv.isOnline && (
                      <span className={styles.onlineStatus}>Online</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className={styles.chatActions}>
                <button className={styles.actionButton}>
                  <Phone size={18} />
                </button>
                <button className={styles.actionButton}>
                  <Video size={18} />
                </button>
                <button className={styles.actionButton}>
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className={styles.messagesContainer}>
              <div className={styles.messagesList}>
                {messages.map((message, index) => (
                  <div key={message.id} className={styles.message}>
                    <div className={styles.messageContent}>
                      {message.sender_id === user!.id ? (
                        <div className={styles.sentMessage}>
                          <div className={styles.messageBubble}>
                            {message.content}
                          </div>
                          <div className={styles.messageTime}>
                            {formatTimeAgo(message.created_at)}
                          </div>
                        </div>
                      ) : (
                        <div className={styles.receivedMessage}>
                          <div className={styles.messageBubble}>
                            {message.content}
                          </div>
                          <div className={styles.messageTime}>
                            {formatTimeAgo(message.created_at)}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Message Input */}
            <div className={styles.messageInputContainer}>
              {error && (
                <div className={styles.errorMessage}>
                  {error}
                </div>
              )}
              
              <div className={styles.inputWrapper}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                  placeholder="Type a message..."
                  className={styles.messageInput}
                />
                
                <button className={styles.attachButton}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileUpload}
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    className={styles.fileInput}
                  />
                  <Paperclip size={20} />
                </button>
                
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className={styles.sendButton}
                >
                  <Send size={20} />
                </button>
              </div>
              
              {isTyping && (
                <div className={styles.typingIndicator}>
                  <span>You are typing...</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          role: 'student' | 'athlete' | 'sensei'
          karate_style: string
          current_belt: string
          years_training: number
          weight_class?: string
          dojo_id?: string
          respect_score: number
          avatar_url?: string
          bio?: string
          competition_level?: string
          is_verified: boolean
          last_active?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email: string
          role: 'student' | 'athlete' | 'sensei'
          karate_style: string
          current_belt: string
          years_training: number
          weight_class?: string
          dojo_id?: string
          respect_score?: number
          avatar_url?: string
          bio?: string
          competition_level?: string
          is_verified?: boolean
        }
        Update: {
          full_name?: string
          email?: string
          role?: 'student' | 'athlete' | 'sensei'
          karate_style?: string
          current_belt?: string
          years_training?: number
          weight_class?: string
          dojo_id?: string
          respect_score?: number
          avatar_url?: string
          bio?: string
          competition_level?: string
          is_verified?: boolean
          last_active?: string
          updated_at?: string
        }
      }
      dojos: {
        Row: {
          id: string
          name: string
          description?: string
          sensei_id: string
          invite_code: string
          city: string
          country: string
          address?: string
          phone?: string
          email?: string
          website?: string
          verified: boolean
          verification_documents?: string[]
          max_members: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          name: string
          description?: string
          sensei_id: string
          invite_code: string
          city: string
          country: string
          address?: string
          phone?: string
          email?: string
          website?: string
          verified?: boolean
          verification_documents?: string[]
          max_members?: number
          is_active?: boolean
        }
        Update: {
          name?: string
          description?: string
          sensei_id?: string
          invite_code?: string
          city?: string
          country?: string
          address?: string
          phone?: string
          email?: string
          website?: string
          verified?: boolean
          verification_documents?: string[]
          max_members?: number
          is_active?: boolean
          updated_at?: string
        }
      }
      belt_requests: {
        Row: {
          id: string
          user_id: string
          requested_belt: string
          current_belt: string
          status: 'pending' | 'approved' | 'rejected'
          video_proof_url?: string
          additional_notes?: string
          sensei_feedback?: string
          approved_by?: string
          reviewed_at?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          requested_belt: string
          current_belt: string
          video_proof_url?: string
          additional_notes?: string
        }
        Update: {
          status?: 'pending' | 'approved' | 'rejected'
          video_proof_url?: string
          additional_notes?: string
          sensei_feedback?: string
          approved_by?: string
          reviewed_at?: string
          updated_at?: string
        }
      }
      training_sessions: {
        Row: {
          id: string
          user_id: string
          type: 'kata' | 'drills' | 'sparring' | 'conditioning' | 'meditation'
          subtype?: string
          duration: number
          intensity_level?: number
          notes?: string
          calories_burned?: number
          completed: boolean
          created_at: string
        }
        Insert: {
          user_id: string
          type: 'kata' | 'drills' | 'sparring' | 'conditioning' | 'meditation'
          subtype?: string
          duration: number
          intensity_level?: number
          notes?: string
          calories_burned?: number
          completed?: boolean
        }
        Update: {
          type?: 'kata' | 'drills' | 'sparring' | 'conditioning' | 'meditation'
          subtype?: string
          duration?: number
          intensity_level?: number
          notes?: string
          calories_burned?: number
          completed?: boolean
        }
      }
      training_videos: {
        Row: {
          id: string
          user_id: string
          title: string
          description?: string
          video_url: string
          thumbnail_url?: string
          duration?: number
          visibility: 'private' | 'dojo' | 'public'
          tags?: string[]
          training_type?: 'kata' | 'drills' | 'sparring' | 'conditioning'
          is_featured: boolean
          respect_count: number
          view_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          title: string
          description?: string
          video_url: string
          thumbnail_url?: string
          duration?: number
          visibility?: 'private' | 'dojo' | 'public'
          tags?: string[]
          training_type?: 'kata' | 'drills' | 'sparring' | 'conditioning'
          is_featured?: boolean
          respect_count?: number
          view_count?: number
        }
        Update: {
          title?: string
          description?: string
          video_url?: string
          thumbnail_url?: string
          duration?: number
          visibility?: 'private' | 'dojo' | 'public'
          tags?: string[]
          training_type?: 'kata' | 'drills' | 'sparring' | 'conditioning'
          is_featured?: boolean
          respect_count?: number
          view_count?: number
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          sender_id: string
          receiver_id?: string
          dojo_id?: string
          content: string
          message_type: 'text' | 'image' | 'video' | 'file'
          attachment_url?: string
          is_read: boolean
          read_at?: string
          is_deleted: boolean
          deleted_at?: string
          created_at: string
        }
        Insert: {
          sender_id: string
          receiver_id?: string
          dojo_id?: string
          content: string
          message_type?: 'text' | 'image' | 'video' | 'file'
          attachment_url?: string
        }
        Update: {
          content?: string
          message_type?: 'text' | 'image' | 'video' | 'file'
          attachment_url?: string
          is_read?: boolean
          read_at?: string
          is_deleted?: boolean
          deleted_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'belt_request' | 'belt_approved' | 'belt_rejected' | 'dojo_invite' | 'message' | 'respect_given' | 'new_follower' | 'training_reminder'
          title: string
          message: string
          data?: any
          is_read: boolean
          read_at?: string
          action_url?: string
          expires_at?: string
          created_at: string
        }
        Insert: {
          user_id: string
          type: 'belt_request' | 'belt_approved' | 'belt_rejected' | 'dojo_invite' | 'message' | 'respect_given' | 'new_follower' | 'training_reminder'
          title: string
          message: string
          data?: any
          action_url?: string
          expires_at?: string
        }
        Update: {
          type?: 'belt_request' | 'belt_approved' | 'belt_rejected' | 'dojo_invite' | 'message' | 'respect_given' | 'new_follower' | 'training_reminder'
          title?: string
          message?: string
          data?: any
          is_read?: boolean
          read_at?: string
          action_url?: string
          expires_at?: string
        }
      }
      respect_given: {
        Row: {
          id: string
          giver_id: string
          receiver_id: string
          target_type: 'video' | 'profile' | 'comment'
          target_id: string
          created_at: string
        }
        Insert: {
          giver_id: string
          receiver_id: string
          target_type: 'video' | 'profile' | 'comment'
          target_id: string
        }
      }
      analytics: {
        Row: {
          id: string
          user_id: string
          week_start: string
          weekly_sessions: number
          total_minutes: number
          consistency_score: number
          belt_progress_percent: number
          respect_earned: number
          calories_burned: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          week_start: string
          weekly_sessions?: number
          total_minutes?: number
          consistency_score?: number
          belt_progress_percent?: number
          respect_earned?: number
          calories_burned?: number
        }
        Update: {
          weekly_sessions?: number
          total_minutes?: number
          consistency_score?: number
          belt_progress_percent?: number
          respect_earned?: number
          calories_burned?: number
          updated_at?: string
        }
      }
      training_plans: {
        Row: {
          id: string
          user_id: string
          name: string
          description?: string
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          focus_areas?: string[]
          estimated_duration?: number
          exercises?: any
          is_public: boolean
          usage_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          name: string
          description?: string
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          focus_areas?: string[]
          estimated_duration?: number
          exercises?: any
          is_public?: boolean
          usage_count?: number
        }
        Update: {
          name?: string
          description?: string
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          focus_areas?: string[]
          estimated_duration?: number
          exercises?: any
          is_public?: boolean
          usage_count?: number
          updated_at?: string
        }
      }
      kata_library: {
        Row: {
          id: string
          name: string
          description?: string
          level: 'beginner' | 'intermediate' | 'advanced'
          style?: string
          duration?: number
          difficulty?: number
          video_url?: string
          diagram_url?: string
          instructions?: string
          created_by?: string
          is_verified: boolean
          created_at: string
        }
        Insert: {
          name: string
          description?: string
          level: 'beginner' | 'intermediate' | 'advanced'
          style?: string
          duration?: number
          difficulty?: number
          video_url?: string
          diagram_url?: string
          instructions?: string
          created_by?: string
          is_verified?: boolean
        }
        Update: {
          name?: string
          description?: string
          level?: 'beginner' | 'intermediate' | 'advanced'
          style?: string
          duration?: number
          difficulty?: number
          video_url?: string
          diagram_url?: string
          instructions?: string
          is_verified?: boolean
        }
      }
      training_drills: {
        Row: {
          id: string
          name: string
          description?: string
          focus_area: 'speed' | 'power' | 'flexibility' | 'balance' | 'endurance' | 'technique'
          equipment_needed?: string[]
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          duration?: number
          reps_sets?: string
          video_url?: string
          instructions?: string
          created_by?: string
          is_verified: boolean
          created_at: string
        }
        Insert: {
          name: string
          description?: string
          focus_area: 'speed' | 'power' | 'flexibility' | 'balance' | 'endurance' | 'technique'
          equipment_needed?: string[]
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          duration?: number
          reps_sets?: string
          video_url?: string
          instructions?: string
          created_by?: string
          is_verified?: boolean
        }
        Update: {
          name?: string
          description?: string
          focus_area?: 'speed' | 'power' | 'flexibility' | 'balance' | 'endurance' | 'technique'
          equipment_needed?: string[]
          difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
          duration?: number
          reps_sets?: string
          video_url?: string
          instructions?: string
          is_verified?: boolean
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Export individual types for easier usage
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Dojo = Database['public']['Tables']['dojos']['Row']
export type BeltRequest = Database['public']['Tables']['belt_requests']['Row']
export type TrainingSession = Database['public']['Tables']['training_sessions']['Row']
export type TrainingVideo = Database['public']['Tables']['training_videos']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type RespectGiven = Database['public']['Tables']['respect_given']['Row']
export type Analytics = Database['public']['Tables']['analytics']['Row']
export type TrainingPlan = Database['public']['Tables']['training_plans']['Row']
export type Kata = Database['public']['Tables']['kata_library']['Row']
export type TrainingDrill = Database['public']['Tables']['training_drills']['Row']

// Export common role and status types
export type Role = 'student' | 'athlete' | 'sensei'
export type BeltStatus = 'pending' | 'approved' | 'rejected'
export type VideoVisibility = 'private' | 'dojo' | 'public'
export type MessageType = 'text' | 'image' | 'video' | 'file'
export type NotificationType = 'belt_request' | 'belt_approved' | 'belt_rejected' | 'dojo_invite' | 'message' | 'respect_given' | 'new_follower' | 'training_reminder'
export type TrainingType = 'kata' | 'drills' | 'sparring' | 'conditioning' | 'meditation'
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'
export type FocusArea = 'speed' | 'power' | 'flexibility' | 'balance' | 'endurance' | 'technique'

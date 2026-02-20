import { supabase } from '../lib/supabase'
import type { 
  Profile, 
  Dojo, 
  BeltRequest, 
  TrainingSession, 
  TrainingVideo, 
  Analytics,
  Message,
  Notification,
  RespectGiven,
  TrainingPlan,
  Kata,
  TrainingDrill
} from '../ui/types/database'

// =================================================================
// PROFILE SERVICES
// =================================================================

export class ProfileService {
  static async getProfile(userId: string) {
    return await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
  }

  static async updateProfile(userId: string, updates: Partial<Profile>) {
    return await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
  }

  static async getDojoMembers(dojoId: string) {
    return await supabase
      .from('profiles')
      .select('*')
      .eq('dojo_id', dojoId)
      .order('respect_score', { ascending: false })
  }

  static async searchProfiles(query: string, filters?: any) {
    let dbQuery = supabase
      .from('profiles')
      .select('*')
      .or(`full_name.ilike.%${query}%,karate_style.ilike.%${query}%`)

    if (filters?.role) {
      dbQuery = dbQuery.eq('role', filters.role)
    }
    if (filters?.dojo_id) {
      dbQuery = dbQuery.eq('dojo_id', filters.dojo_id)
    }

    return await dbQuery.order('respect_score', { ascending: false })
  }

  static async getLeaderboard(limit = 50, role?: string) {
    let query = supabase
      .from('profiles')
      .select('full_name, current_belt, respect_score, years_training, avatar_url, dojo_id')
      .order('respect_score', { ascending: false })
      .limit(limit)

    if (role) {
      query = query.eq('role', role)
    }

    return await query
  }
}

// =================================================================
// DOJO SERVICES
// =================================================================

export class DojoService {
  static async createDojo(dojoData: Omit<Dojo, 'id' | 'created_at' | 'updated_at' | 'invite_code'>) {
    const inviteCode = await this.generateInviteCode()
    
    return await supabase
      .from('dojos')
      .insert({ ...dojoData, invite_code: inviteCode })
      .select()
      .single()
  }

  static async generateInviteCode(): Promise<string> {
    // Call the database function
    const { data, error } = await supabase.rpc('generate_invite_code')
    return data || ''
  }

  static async getDojoByInviteCode(inviteCode: string) {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('invite_code', inviteCode)
      .single()
  }

  static async joinDojo(userId: string, dojoId: string) {
    return await supabase
      .from('profiles')
      .update({ 
        dojo_id: dojoId, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', userId)
  }

  static async getMyDojo(senseiId: string) {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('sensei_id', senseiId)
      .single()
  }

  static async getAllDojos(limit = 20) {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('verified', true)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async updateDojo(dojoId: string, updates: Partial<Dojo>) {
    return await supabase
      .from('dojos')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', dojoId)
  }
}

// =================================================================
// BELT REQUEST SERVICES
// =================================================================

export class BeltRequestService {
  static async createBeltRequest(request: Omit<BeltRequest, 'id' | 'created_at' | 'updated_at' | 'status'>) {
    return await supabase
      .from('belt_requests')
      .insert({ ...request, status: 'pending' })
      .select()
      .single()
  }

  static async getUserBeltRequests(userId: string) {
    return await supabase
      .from('belt_requests')
      .select(`
        *,
        profiles!belt_requests_user_id_fkey (
          full_name,
          current_belt
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  }

  static async getDojoBeltRequests(dojoId: string) {
    return await supabase
      .from('belt_requests_view')
      .select('*')
      .eq('dojo_id', dojoId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
  }

  static async updateBeltRequest(requestId: string, status: 'approved' | 'rejected', approvedBy: string, feedback?: string) {
    const updateData: any = { 
      status, 
      approved_by: approvedBy,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    if (feedback) {
      updateData.sensei_feedback = feedback
    }

    return await supabase
      .from('belt_requests')
      .update(updateData)
      .eq('id', requestId)
  }

  static async uploadBeltProof(userId: string, file: File): Promise<{ url: string; error: any }> {
    const fileName = `belt-proofs/${userId}/${Date.now()}-${file.name}`
    
    const { data, error } = await supabase.storage
      .from('belt-proofs')
      .upload(fileName, file)

    if (error) return { url: '', error }

    const { data: { publicUrl } } = supabase.storage
      .from('belt-proofs')
      .getPublicUrl(fileName)

    return { url: publicUrl, error: null }
  }
}

// =================================================================
// TRAINING SERVICES
// =================================================================

export class TrainingService {
  static async logTrainingSession(session: Omit<TrainingSession, 'id' | 'created_at'>) {
    return await supabase
      .from('training_sessions')
      .insert(session)
      .select()
      .single()
  }

  static async getUserTrainingSessions(userId: string, limit = 10) {
    return await supabase
      .from('training_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async getWeeklyStats(userId: string) {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    return await supabase
      .from('training_sessions')
      .select('duration, type, intensity_level, calories_burned')
      .eq('user_id', userId)
      .gte('created_at', oneWeekAgo.toISOString())
  }

  static async getMonthlyStats(userId: string, months = 6) {
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months)

    return await supabase
      .from('training_sessions')
      .select('duration, type, created_at')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false })
  }

  static async getTrainingPlans(userId?: string, isPublic = false) {
    let query = supabase
      .from('training_plans')
      .select('*')
      .eq('is_public', isPublic)
      .order('usage_count', { ascending: false })

    if (userId) {
      query = query.eq('user_id', userId)
    }

    return await query
  }

  static async createTrainingPlan(plan: Omit<TrainingPlan, 'id' | 'created_at' | 'updated_at' | 'usage_count'>) {
    return await supabase
      .from('training_plans')
      .insert(plan)
      .select()
      .single()
  }
}

// =================================================================
// VIDEO SERVICES
// =================================================================

export class VideoService {
  static async uploadVideo(file: File, userId: string, metadata: {
    title: string
    description?: string
    visibility: 'private' | 'dojo' | 'public'
    training_type?: string
    tags?: string[]
  }) {
    // Upload file to storage
    const fileName = `training-videos/${userId}/${Date.now()}-${file.name}`
    const { error: uploadError } = await supabase.storage
      .from('training-videos')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('training-videos')
      .getPublicUrl(fileName)

    // Create video record
    return await supabase
      .from('training_videos')
      .insert({
        user_id: userId,
        title: metadata.title,
        description: metadata.description,
        video_url: publicUrl,
        visibility: metadata.visibility,
        training_type: metadata.training_type,
        tags: metadata.tags || [],
        duration: 0, // Will be updated after video processing
      })
      .select()
      .single()
  }

  static async getUserVideos(userId: string, limit = 20) {
    return await supabase
      .from('training_videos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async getPublicVideos(limit = 50, filters?: any) {
    let query = supabase
      .from('public_training_videos_view')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (filters?.training_type) {
      query = query.eq('training_type', filters.training_type)
    }

    return await query
  }

  static async getDojoVideos(dojoId: string, limit = 30) {
    return await supabase
      .from('training_videos')
      .select(`
        *,
        profiles!training_videos_user_id_fkey (
          full_name,
          current_belt,
          avatar_url
        )
      `)
      .eq('user_id', 
        supabase.rpc('get_dojo_member_ids', { dojo_id: dojoId })
      )
      .in('visibility', ['dojo', 'public'])
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async giveRespect(videoId: string, giverId: string, receiverId: string) {
    return await supabase
      .from('respect_given')
      .insert({
        giver_id: giverId,
        receiver_id: receiverId,
        target_type: 'video',
        target_id: videoId
      })

    // Update video respect count
    await supabase.rpc('increment_video_respect', { video_id: videoId })
  }

  static async updateVideo(videoId: string, updates: Partial<TrainingVideo>) {
    return await supabase
      .from('training_videos')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', videoId)
  }
}

// =================================================================
// MESSAGING SERVICES
// =================================================================

export class MessageService {
  static async sendMessage(message: Omit<Message, 'id' | 'created_at' | 'is_read'>) {
    return await supabase
      .from('messages')
      .insert(message)
      .select(`
        *,
        profiles!messages_sender_id_fkey (
          full_name,
          avatar_url,
          current_belt
        )
      `)
      .single()
  }

  static async getUserMessages(userId: string, limit = 50) {
    return await supabase
      .from('messages')
      .select(`
        *,
        profiles!messages_sender_id_fkey (
          full_name,
          avatar_url,
          current_belt
        )
      `)
      .or(`receiver_id.eq.${userId},dojo_id.in.(SELECT dojo_id FROM profiles WHERE id = ${userId})`)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async getDojoMessages(dojoId: string, limit = 50) {
    return await supabase
      .from('messages')
      .select(`
        *,
        profiles!messages_sender_id_fkey (
          full_name,
          avatar_url,
          current_belt
        )
      `)
      .eq('dojo_id', dojoId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async markAsRead(messageIds: string[], userId: string) {
    return await supabase
      .from('messages')
      .update({ 
        is_read: true, 
        read_at: new Date().toISOString() 
      })
      .in('id', messageIds)
      .or(`receiver_id.eq.${userId},dojo_id.in.(SELECT dojo_id FROM profiles WHERE id = ${userId})`)
  }

  static async subscribeToMessages(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`messages:${userId}`)
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages',
          filter: `receiver_id=eq.${userId}`
        }, 
        callback
      )
      .subscribe()
  }
}

// =================================================================
// NOTIFICATION SERVICES
// =================================================================

export class NotificationService {
  static async getNotifications(userId: string, limit = 20) {
    return await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async markAsRead(notificationIds: string[], userId: string) {
    return await supabase
      .from('notifications')
      .update({ 
        is_read: true, 
        read_at: new Date().toISOString() 
      })
      .in('id', notificationIds)
      .eq('user_id', userId)
  }

  static async createNotification(notification: Omit<Notification, 'id' | 'created_at' | 'is_read'>) {
    return await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single()
  }

  static async subscribeToNotifications(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        }, 
        callback
      )
      .subscribe()
  }
}

// =================================================================
// ANALYTICS SERVICES
// =================================================================

export class AnalyticsService {
  static async getUserAnalytics(userId: string, weeks = 12) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - (weeks * 7))

    return await supabase
      .from('analytics')
      .select('*')
      .eq('user_id', userId)
      .gte('week_start', startDate.toISOString())
      .order('week_start', { ascending: false })
  }

  static async getCurrentWeekAnalytics(userId: string) {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)

    return await supabase
      .from('analytics')
      .select('*')
      .eq('user_id', userId)
      .eq('week_start', weekStart.toISOString().split('T')[0])
      .single()
  }

  static async getProgressMetrics(userId: string) {
    return await supabase
      .rpc('get_user_progress_metrics', { user_id: userId })
  }
}

// =================================================================
// CONTENT LIBRARY SERVICES
// =================================================================

export class ContentService {
  static async getKataLibrary(filters?: any) {
    let query = supabase
      .from('kata_library')
      .select('*')
      .eq('is_verified', true)
      .order('difficulty', { ascending: true })

    if (filters?.level) {
      query = query.eq('level', filters.level)
    }
    if (filters?.style) {
      query = query.eq('style', filters.style)
    }

    return await query
  }

  static async getTrainingDrills(filters?: any) {
    let query = supabase
      .from('training_drills')
      .select('*')
      .eq('is_verified', true)
      .order('difficulty_level', { ascending: true })

    if (filters?.focus_area) {
      query = query.eq('focus_area', filters.focus_area)
    }
    if (filters?.difficulty_level) {
      query = query.eq('difficulty_level', filters.difficulty_level)
    }

    return await query
  }

  static async addKata(kata: Omit<Kata, 'id' | 'created_at' | 'is_verified'>) {
    return await supabase
      .from('kata_library')
      .insert(kata)
      .select()
      .single()
  }

  static async addDrill(drill: Omit<TrainingDrill, 'id' | 'created_at' | 'is_verified'>) {
    return await supabase
      .from('training_drills')
      .insert(drill)
      .select()
      .single()
  }
}

// =================================================================
// REAL-TIME SUBSCRIPTIONS
// =================================================================

export class RealtimeService {
  static subscribeToUserUpdates(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`user:${userId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'profiles',
          filter: `id=eq.${userId}`
        }, 
        callback
      )
      .subscribe()
  }

  static subscribeToDojoUpdates(dojoId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`dojo:${dojoId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'belt_requests',
          filter: `dojo_id=eq.${dojoId}`
        }, 
        callback
      )
      .subscribe()
  }

  static subscribeToTrainingFeed(callback: (payload: any) => void) {
    return supabase
      .channel('training-feed')
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'training_videos',
          filter: `visibility=eq.public`
        }, 
        callback
      )
      .subscribe()
  }
}

// =================================================================
// UTILITY FUNCTIONS
// =================================================================

export class UtilityService {
  static async uploadAvatar(userId: string, file: File) {
    const fileName = `avatars/${userId}/${Date.now()}-${file.name}`
    
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file)

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return publicUrl
  }

  static async searchGlobal(query: string, userId?: string) {
    const searches = []

    // Search profiles
    if (userId) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, current_belt, role, avatar_url')
        .ilike('full_name', `%${query}%`)
        .limit(5)

      searches.push({ type: 'profiles', data: profiles })
    }

    // Search public videos
    const { data: videos } = await supabase
      .from('public_training_videos_view')
      .select('id, title, description, user_name, respect_count')
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(5)

    searches.push({ type: 'videos', data: videos })

    // Search dojos
    const { data: dojos } = await supabase
      .from('dojos')
      .select('id, name, city, country')
      .eq('verified', true)
      .ilike('name', `%${query}%`)
      .limit(5)

    searches.push({ type: 'dojos', data: dojos })

    return searches
  }
}

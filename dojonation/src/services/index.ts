import { supabase } from '../lib/supabase'
import type { Profile, Dojo, BeltRequest, TrainingSession, TrainingVideo, Analytics } from '../ui/types/database'

export class ProfileService {
  static async getProfile(userId: string): Promise<{ data: Profile | null; error: any }> {
    return await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
  }

  static async updateProfile(userId: string, updates: Partial<Profile>): Promise<{ error: any }> {
    return await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
  }

  static async getDojoMembers(dojoId: string): Promise<{ data: Profile[] | null; error: any }> {
    return await supabase
      .from('profiles')
      .select('*')
      .eq('dojo_id', dojoId)
  }
}

export class DojoService {
  static async createDojo(dojo: Omit<Dojo, 'id' | 'created_at' | 'verified'>): Promise<{ data: Dojo | null; error: any }> {
    return await supabase
      .from('dojos')
      .insert(dojo)
      .select()
      .single()
  }

  static async getDojoByInviteCode(inviteCode: string): Promise<{ data: Dojo | null; error: any }> {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('invite_code', inviteCode)
      .single()
  }

  static async joinDojo(userId: string, dojoId: string): Promise<{ error: any }> {
    return await supabase
      .from('profiles')
      .update({ dojo_id: dojoId })
      .eq('id', userId)
  }

  static async getMyDojo(senseiId: string): Promise<{ data: Dojo | null; error: any }> {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('sensei_id', senseiId)
      .single()
  }

  static async getAllDojos(): Promise<{ data: Dojo[] | null; error: any }> {
    return await supabase
      .from('dojos')
      .select('*')
      .eq('verified', true)
  }
}

export class BeltRequestService {
  static async createBeltRequest(request: Omit<BeltRequest, 'id' | 'created_at' | 'status'>): Promise<{ data: BeltRequest | null; error: any }> {
    return await supabase
      .from('belt_requests')
      .insert(request)
      .select()
      .single()
  }

  static async getUserBeltRequests(userId: string): Promise<{ data: BeltRequest[] | null; error: any }> {
    return await supabase
      .from('belt_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  }

  static async getDojoBeltRequests(dojoId: string): Promise<{ data: BeltRequest[] | null; error: any }> {
    return await supabase
      .from('belt_requests')
      .select(`
        *,
        profiles!belt_requests_user_id_fkey (
          full_name,
          current_belt
        )
      `)
      .eq('profiles.dojo_id', dojoId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
  }

  static async updateBeltRequest(requestId: string, status: 'approved' | 'rejected', approvedBy: string): Promise<{ error: any }> {
    const { error } = await supabase
      .from('belt_requests')
      .update({ status, approved_by: approvedBy })
      .eq('id', requestId)

    if (!error && status === 'approved') {
      // Get the belt request to update user's belt
      const { data: request } = await supabase
        .from('belt_requests')
        .select('user_id, requested_belt')
        .eq('id', requestId)
        .single()

      if (request) {
        await supabase
          .from('profiles')
          .update({ current_belt: request.requested_belt })
          .eq('id', request.user_id)
      }
    }

    return { error }
  }
}

export class TrainingService {
  static async logTrainingSession(session: Omit<TrainingSession, 'id' | 'created_at'>): Promise<{ data: TrainingSession | null; error: any }> {
    return await supabase
      .from('training_sessions')
      .insert(session)
      .select()
      .single()
  }

  static async getUserTrainingSessions(userId: string, limit = 10): Promise<{ data: TrainingSession[] | null; error: any }> {
    return await supabase
      .from('training_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async getWeeklyStats(userId: string): Promise<{ data: any; error: any }> {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    return await supabase
      .from('training_sessions')
      .select('duration, type')
      .eq('user_id', userId)
      .gte('created_at', oneWeekAgo.toISOString())
  }
}

export class VideoService {
  static async uploadVideo(file: File, userId: string, visibility: 'private' | 'dojo' | 'public'): Promise<{ data: TrainingVideo | null; error: any }> {
    // Upload file to Supabase Storage
    const fileName = `${userId}/${Date.now()}-${file.name}`
    const { error: uploadError } = await supabase.storage
      .from('training-videos')
      .upload(fileName, file)

    if (uploadError) {
      return { data: null, error: uploadError }
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('training-videos')
      .getPublicUrl(fileName)

    // Create video record
    return await supabase
      .from('training_videos')
      .insert({
        user_id: userId,
        video_url: publicUrl,
        visibility
      })
      .select()
      .single()
  }

  static async getUserVideos(userId: string): Promise<{ data: TrainingVideo[] | null; error: any }> {
    return await supabase
      .from('training_videos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  }

  static async getPublicVideos(limit = 20): Promise<{ data: TrainingVideo[] | null; error: any }> {
    return await supabase
      .from('training_videos')
      .select(`
        *,
        profiles!training_videos_user_id_fkey (
          full_name,
          current_belt,
          respect_score
        )
      `)
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  static async getDojoVideos(dojoId: string): Promise<{ data: TrainingVideo[] | null; error: any }> {
    return await supabase
      .from('training_videos')
      .select(`
        *,
        profiles!training_videos_user_id_fkey (
          full_name,
          current_belt
        )
      `)
      .eq('profiles.dojo_id', dojoId)
      .in('visibility', ['dojo', 'public'])
      .order('created_at', { ascending: false })
  }
}

export class AnalyticsService {
  static async getUserAnalytics(userId: string): Promise<{ data: Analytics | null; error: any }> {
    return await supabase
      .from('analytics')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()
  }

  static async updateUserAnalytics(userId: string, updates: Partial<Analytics>): Promise<{ error: any }> {
    // Check if analytics record exists
    const { data: existing } = await supabase
      .from('analytics')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (existing) {
      return await supabase
        .from('analytics')
        .update(updates)
        .eq('user_id', userId)
    } else {
      return await supabase
        .from('analytics')
        .insert({ user_id: userId, ...updates })
    }
  }

  static async getLeaderboard(limit = 50): Promise<{ data: any[] | null; error: any }> {
    return await supabase
      .from('profiles')
      .select('full_name, current_belt, respect_score, years_training')
      .eq('role', 'athlete')
      .order('respect_score', { ascending: false })
      .limit(limit)
  }
}

export class RespectService {
  static async giveRespect(giverId: string, receiverId: string): Promise<{ error: any }> {
    // Check if giver has authority (sensei or higher belt)
    const { data: giver } = await ProfileService.getProfile(giverId)
    const { data: receiver } = await ProfileService.getProfile(receiverId)

    if (!giver || !receiver) {
      return { error: new Error('User not found') }
    }

    // Only sensei can give respect, or higher belt students
    const beltOrder = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'brown', 'black']
    const giverRank = beltOrder.indexOf(giver.current_belt.toLowerCase())
    const receiverRank = beltOrder.indexOf(receiver.current_belt.toLowerCase())

    if (giver.role !== 'sensei' && giverRank <= receiverRank) {
      return { error: new Error('Insufficient authority to give respect') }
    }

    // Update receiver's respect score
    return await supabase
      .from('profiles')
      .update({ respect_score: receiver.respect_score + 1 })
      .eq('id', receiverId)
  }
}

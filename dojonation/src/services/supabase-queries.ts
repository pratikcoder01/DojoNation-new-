import { supabase } from '../lib/supabase'

/**
 * Performance-optimized Supabase utilities
 */
export class SupabaseQueries {
  /**
   * Optimized profile query with only needed fields
   */
  static async getProfile(userId: string) {
    return await supabase
      .from('profiles')
      .select('id, full_name, email, role, current_belt, dojo_id, avatar_url, respect_score, years_training')
      .eq('id', userId)
      .single()
  }

  /**
   * Optimized belt requests query
   */
  static async getUserBeltRequests(userId: string, limit = 10) {
    return await supabase
      .from('belt_requests')
      .select(`
        id,
        requested_belt,
        current_belt,
        status,
        created_at,
        video_proof_url,
        additional_notes,
        sensei_feedback,
        reviewed_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  /**
   * Optimized dojo members query
   */
  static async getDojoMembers(dojoId: string, limit = 50) {
    return await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        current_belt,
        respect_score,
        years_training,
        role
      `)
      .eq('dojo_id', dojoId)
      .order('respect_score', { ascending: false })
      .limit(limit)
  }

  /**
   * Optimized training videos query
   */
  static async getUserVideos(userId: string, limit = 20) {
    return await supabase
      .from('training_videos')
      .select(`
        id,
        title,
        video_url,
        visibility,
        duration,
        created_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  /**
   * Optimized public videos query
   */
  static async getPublicVideos(limit = 20) {
    return await supabase
      .from('training_videos')
      .select(`
        id,
        title,
        video_url,
        visibility,
        duration,
        created_at,
        profiles!inner (
          full_name,
          current_belt
        )
      `)
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .limit(limit)
  }

  /**
   * Batch insert for better performance
   */
  static async batchInsert<T>(table: string, records: Partial<T>[]) {
    return await supabase
      .from(table)
      .insert(records)
      .select()
  }

  /**
   * Optimized count queries
   */
  static async countRecords(table: string, filter?: Record<string, any>) {
    const query = supabase
      .from(table)
      .select('id', { count: 'exact' })
    
    if (filter) {
      query.match(filter)
    }
    
    return await query
  }
}

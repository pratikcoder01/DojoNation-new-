import { supabase } from '../lib/supabase'
import type { TrainingVideo } from '../ui/types/database'

/**
 * Video Service
 * Handles training video uploads and management
 */
export class VideoService {
  /**
   * Upload training video
   */
  static async uploadTrainingVideo(userId: string, file: File, isPublic: boolean = false): Promise<{ url: string; error: any }> {
    const fileName = `training-videos/${userId}/${Date.now()}-${file.name}`
    
    const { data, error } = await supabase.storage
      .from('training-videos')
      .upload(fileName, file)

    if (error) {
      console.error('Error uploading training video:', error)
      return { url: '', error }
    }

    // Insert video record into database
    const { error: insertError } = await supabase
      .from('training_videos')
      .insert({
        user_id: userId,
        title: file.name,
        video_url: data.path,
        visibility: isPublic ? 'public' : 'private',
        duration: 0, // Will be updated after processing
        created_at: new Date().toISOString()
      })

    if (insertError) {
      console.error('Error inserting video record:', insertError)
      return { url: '', error: insertError }
    }

    const { data: { publicUrl } } = await supabase.storage
      .from('training-videos')
      .getPublicUrl(data.path)

    return { url: publicUrl, error: null }
  }

  /**
   * Get user's training videos
   */
  static async getUserVideos(userId: string): Promise<{ data: TrainingVideo[] | null; error: any }> {
    const { data, error } = await supabase
      .from('training_videos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching user videos:', error)
      return { data: null, error: error.message }
    }

    return { data: data || [], error }
  }

  /**
   * Get public training videos
   */
  static async getPublicVideos(limit = 20): Promise<{ data: TrainingVideo[] | null; error: any }> {
    const { data, error } = await supabase
      .from('training_videos')
      .select('*')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching public videos:', error)
      return { data: null, error: error.message }
    }

    return { data: data || [], error }
  }

  /**
   * Update video visibility
   */
  static async updateVideoVisibility(videoId: string, isPublic: boolean): Promise<{ error: any }> {
    const { error } = await supabase
      .from('training_videos')
      .update({
        visibility: isPublic ? 'public' : 'private',
        updated_at: new Date().toISOString()
      })
      .eq('id', videoId)

    if (error) {
      console.error('Error updating video visibility:', error)
      return { error: error.message }
    }

    return { error: null }
  }

  /**
   * Delete video
   */
  static async deleteVideo(videoId: string): Promise<{ error: any }> {
    const { error } = await supabase
      .from('training_videos')
      .delete()
      .eq('id', videoId)

    if (error) {
      console.error('Error deleting video:', error)
      return { error: error.message }
    }

    return { error: null }
  }
}

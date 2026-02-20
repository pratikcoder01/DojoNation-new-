import { supabase } from '../lib/supabase'

/**
 * Belt Request Service
 * Handles belt request submissions and management
 */
export class BeltRequestService {
  /**
   * Submit a new belt request
   */
  static async createBeltRequest(request: {
    requested_belt: string;
    current_belt: string;
    video_proof_url?: string;
    additional_notes?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user?.id) {
      return { error: new Error('User not authenticated') }
    }

    const { data, error } = await supabase
      .from('belt_requests')
      .insert({
        user_id: user.id,
        requested_belt: request.requested_belt,
        current_belt: request.current_belt,
        video_proof_url: request.video_proof_url,
        additional_notes: request.additional_notes,
        status: 'pending'
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating belt request:', error)
      return { error: error.message }
    }

    return { data }
  }

  /**
   * Get user's belt requests
   */
  static async getUserBeltRequests(userId: string) {
    const { data, error } = await supabase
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

    if (error) {
      console.error('Error fetching belt requests:', error)
      return { error: error.message }
    }

    return { data: data || [] }
  }

  /**
   * Get dojo's belt requests (for sensei)
   */
  static async getDojoBeltRequests(dojoId: string) {
    const { data, error } = await supabase
      .from('belt_requests_view')
      .select('*')
      .eq('dojo_id', dojoId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching dojo belt requests:', error)
      return { error: error.message }
    }

    return { data: data || [] }
  }

  /**
   * Update belt request (approve/reject)
   */
  static async updateBeltRequest(
    requestId: string,
    status: 'approved' | 'rejected',
    feedback?: string
  ) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user?.id) {
      return { error: new Error('User not authenticated') }
    }

    const updateData: any = {
      status,
      approved_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    if (feedback) {
      updateData.sensei_feedback = feedback
    }

    const { data, error } = await supabase
      .from('belt_requests')
      .update(updateData)
      .eq('id', requestId)

    if (error) {
      console.error('Error updating belt request:', error)
      return { error: error.message }
    }

    return { data }
  }

  /**
   * Upload belt proof video
   */
  static async uploadBeltProof(userId: string, file: File): Promise<{ url: string; error: any }> {
    const fileName = `belt-proofs/${userId}/${Date.now()}-${file.name}`
    
    const { data, error } = await supabase.storage
      .from('belt-proofs')
      .upload(fileName, file)

    if (error) {
      console.error('Error uploading belt proof:', error)
      return { url: '', error }
    }

    const { data: { publicUrl } } = await supabase.storage
      .from('belt-proofs')
      .getPublicUrl(data.path)

    return { url: publicUrl, error: null }
  }

  /**
   * Upload avatar image
   */
  static async uploadAvatar(userId: string, file: File): Promise<{ url: string; error: any }> {
    const fileName = `avatars/${userId}/${Date.now()}-${file.name}`
    
    const { data: uploadResult, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file)

    if (error) {
      console.error('Error uploading avatar:', error)
      return { url: '', error }
    }

    const { data: { publicUrl } } = await supabase.storage
      .from('avatars')
      .getPublicUrl(uploadResult.path)

    return { url: publicUrl, error: null }
  }
}


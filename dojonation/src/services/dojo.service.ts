import { supabase } from '../lib/supabase'
import type { Dojo } from '../ui/types/database'

/**
 * Dojo Service
 * Handles dojo creation and management
 */
export class DojoService {
  /**
   * Create a new dojo
   */
  static async createDojo(dojoData: {
    name: string;
    description?: string;
    city: string;
    country: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user?.id) {
      return { error: new Error('User not authenticated') }
    }

    const { data: dojo, error } = await supabase
      .from('dojos')
      .insert({
        sensei_id: user.id,
        name: dojoData.name,
        description: dojoData.description,
        city: dojoData.city,
        country: dojoData.country,
        address: dojoData.address,
        phone: dojoData.phone,
        email: dojoData.email,
        website: dojoData.website,
        invite_code: await this.generateInviteCode()
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating dojo:', error)
      return { error: error.message }
    }

    return { data: dojo }
  }

  /**
   * Generate unique invite code
   */
  static async generateInviteCode(): Promise<string> {
    const { data, error } = await supabase.rpc('generate_invite_code')
    
    if (error) {
      console.error('Error generating invite code:', error)
      return ''
    }

    return data || ''
  }

  /**
   * Join dojo using invite code
   */
  static async joinDojo(inviteCode: string): Promise<{ error: any }> {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user?.id) {
      return { error: new Error('User not authenticated') }
    }

    // First get the dojo to verify it exists and get sensei_id
    const { data: dojo, error } = await supabase
      .from('dojos')
      .select('*')
      .eq('invite_code', inviteCode)
      .single()

    if (error || !dojo) {
      return { error: error || new Error('Invalid invite code') }
    }

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .eq('dojo_id', dojo.id)
      .single()

    if (existingMember) {
      return { error: new Error('Already a member of this dojo') }
    }

    // Join the dojo
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        dojo_id: dojo.id,
        updated_at: new Date().toISOString() 
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Error joining dojo:', updateError)
      return { error: updateError.message }
    }

    return { error: null }
  }

  /**
   * Get user's dojo
   */
  static async getMyDojo(): Promise<{ data: Dojo | null; error: any }> {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user?.id) {
      return { error: new Error('User not authenticated'), data: null }
    }

    const { data, error } = await supabase
      .from('dojos')
      .select('*')
      .eq('sensei_id', user.id)
      .single()

    if (error) {
      console.error('Error fetching user dojo:', error)
      return { error: error.message, data: null }
    }

    return { data, error }
  }

  /**
   * Get all dojos
   */
  static async getAllDojos(limit = 20) {
    const { data, error } = await supabase
      .from('dojos')
      .select('*')
      .eq('verified', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching dojos:', error)
      return { error: error.message, data: [] }
    }

    return { data: data || [], error }
  }
}

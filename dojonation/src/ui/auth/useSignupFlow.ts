import { useSignup } from './SignupContext'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'

export const useSignupFlow = () => {
  const { data } = useSignup()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const createAccount = async () => {
    if (!data.email || !data.password || !data.fullName || !data.role) {
      setError('Please fill in all required fields')
      return { success: false, error: 'Missing required fields' }
    }

    setIsLoading(true)
    setError('')

    try {
      const metadata = {
        full_name: data.fullName,
        role: data.role,
        karate_style: data.karateStyle || 'Unknown',
        current_belt: data.currentBelt || 'white',
        years_training: data.yearsOfTraining || 0,
        weight_class: data.weightClass,
        dojo_name: data.dojoName,
        sensei_name: data.senseiName,
        location: data.location,
        competition_level: data.competitionLevel,
        goals: data.goals,
        accept_code_of_respect: data.acceptCodeOfRespect
      }

      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: metadata
        }
      })

      if (signUpError) {
        setError(signUpError.message)
        return { success: false, error: signUpError.message }
      }

      return { success: true, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }

  return {
    createAccount,
    isLoading,
    error,
    clearError: () => setError('')
  }
}

import apiClient from "./client"

export interface LoginResponse {
  token: string
  refreshToken: string
  user: {
    id: number
    email: string
    nom: string
    prenom: string
    role: string
  }
}

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', { email, password })
    return response.data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  me: async () => {
    const response = await apiClient.get('/auth/me')
    return response.data
  },
}
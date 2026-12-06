import api, { setAuthExpiredHandler } from '@/services/api';
import { create } from 'zustand';
import { clearToken, getAccessToken, getRefreshToken } from '../libs/auth-storage';

type AuthState = {
    isAuthenticated: boolean;
    user: User | null;
    loading: boolean;

    setUser: (user:User|null) => void;
    setIsAuthenticated: (isAuthenticated:boolean) => void;
    setLoading: (loading:boolean) => void;

    fetchUser: () => Promise<void>;
    logout: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    user: null,
    loading: true,

    setIsAuthenticated: (value:boolean) => set({isAuthenticated:value}),
    setUser: (user:User|null) => set({user}),
    setLoading: (loading:boolean) => set({loading}),

    fetchUser: async () => {
        set({loading:true})
        try {
            const [accessToken, refreshToken] = await Promise.all([
                getAccessToken(),
                getRefreshToken()
            ])
            if(!accessToken && !refreshToken){
                set({user:null, isAuthenticated:false})
                return
            }
            
            const res = await api.get('auth/profile')
            set({user:res.data.user, isAuthenticated:true})
        } catch (error) {
            console.log(error,"Error fetching authenticated user")
            set({user:null, isAuthenticated:false})
        }finally{
            set({loading:false})
        }
    },
    logout: async () => {
        try {
            const refreshToken = await getRefreshToken()
            if(refreshToken){
                await api.post('auth/logout', {refreshToken})
            }
        } finally {
            clearToken()
            set({user:null, isAuthenticated:false})
        }
    }
}))

setAuthExpiredHandler(() => {
    useAuthStore.setState({user:null, isAuthenticated:false, loading:false})
})

export default useAuthStore
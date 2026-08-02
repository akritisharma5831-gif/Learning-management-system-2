import { getUser, loginApi, logoutApi, registerApi, updateProfileApi } from "@/Api/user.api"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useUserStore } from "@/Store/user.store"


export const useRegisterHook = ()=>{
    const navigate =  useNavigate()
    return useMutation({
        mutationFn:registerApi,
        onSuccess:(data)=>{
            console.log(data)
            if (data?.token) {
                localStorage.setItem("token", data.token)
            }
            toast.success(data.message)
            if (data?.user?.admin) {
                navigate("/dashboard")
            } else {
                navigate("/")
            }
        },

        onError:(err)=>{
            console.log(err)
        }
    })
}

export const useLoginHook = ()=>{
    const navigate = useNavigate()
    const setUser = useUserStore((state) => state.setUser)
    return useMutation({
        mutationFn:loginApi,
        onSuccess:(data)=>{
            if (data?.token) {
                localStorage.setItem("token", data.token)
            }
            if (data?.user) {
                setUser(data.user)
            }
            toast.success(data?.message)
            if (data?.user?.admin) {
                navigate('/dashboard')
            } else {
                navigate('/')
            }
        },

        onError:(err)=>{
            toast.error(err.response?.data?.message || err.message || "Login failed")
           
        }
    })
}

export const useGetUserHook = ()=>{
    return useQuery({
        queryFn:getUser,
        queryKey:['getUser'],
        retry:false
    })
}


export const useLoggedOut=()=>{
    const navigate = useNavigate()
    const clearUser = useUserStore((state) => state.clearUser)
    return useMutation({
        mutationFn:logoutApi,
        onSuccess:(data)=>{
            localStorage.removeItem("token")
            clearUser()
            toast.success(data?.message)
            navigate('/login')
        },
        onError:(err)=>{
            toast.error(err.response?.data?.message || err.message || "Logout failed")
        }
    })
}

export const useUpdateProfileHook = () => {
    const queryClient = useQueryClient()
    const setUser = useUserStore((state) => state.setUser)
    return useMutation({
        mutationFn: updateProfileApi,
        onSuccess: (data) => {
            if (data?.user) {
                setUser(data.user)
            }
            toast.success(data?.message || "Profile updated successfully")
            queryClient.invalidateQueries(['getUser'])
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to update profile")
        }
    })
}

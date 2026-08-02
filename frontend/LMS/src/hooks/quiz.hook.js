import { addManualQuestionApi, checkQuizApi, createQuiz, deleteQuestionApi, getQuizApi } from '@/Api/quiz.api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export const useCreateQuiz = ()=>{
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn:createQuiz,
        onSuccess:(data)=>{
            toast.success(data.message || "Quiz generated successfully")
            queryClient.invalidateQueries(['checkQuiz'])
            queryClient.invalidateQueries(['getQuiz'])
            queryClient.invalidateQueries(['getCourse'])
        },
        onError:(err)=>{
            toast.error(err.response?.data?.message || "Failed to generate quiz")
        }
    })
}

export const useGetQuiz = (id)=>{
    return useQuery({
        queryFn:()=>getQuizApi(id),
        queryKey:['getQuiz', id],
        enabled:!!id
    })
}

export const useCheckQuiz =(id)=>{
    return useQuery({
        queryFn:()=>checkQuizApi(id),
        queryKey:['checkQuiz', id],
        enabled:!!id
    })
}

export const useAddManualQuestion = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: addManualQuestionApi,
        onSuccess: (data) => {
            toast.success(data.message || "Question added to quiz!")
            queryClient.invalidateQueries(['checkQuiz'])
            queryClient.invalidateQueries(['getQuiz'])
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to add question")
        }
    })
}

export const useDeleteQuestion = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: deleteQuestionApi,
        onSuccess: (data) => {
            toast.success(data.message || "Question deleted")
            queryClient.invalidateQueries(['getQuiz'])
            queryClient.invalidateQueries(['checkQuiz'])
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to delete question")
        }
    })
}

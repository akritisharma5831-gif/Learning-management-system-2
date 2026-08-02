import axios from "axios"

export const getQuizApi = async(id)=>{
    const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/quiz/getQuiz/${id}`,
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials:true
        }
    )
    return res.data
}

export const createQuiz = async(payload)=>{
    const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/quiz/generateQuiz`,
        payload,
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials:true
        }
    )
    return res.data
}

export const checkQuizApi = async(id)=>{
    const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/quiz/checkQuiz/${id}`,
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials:true 
        }
    )
    return res.data
}

export const addManualQuestionApi = async(payload)=>{
    const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/quiz/addQuestion`,
        payload,
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials:true
        }
    )
    return res.data
}

export const deleteQuestionApi = async(questionId)=>{
    const res = await axios.delete(`${import.meta.env.VITE_BASE_URL}/quiz/question/${questionId}`,
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials:true
        }
    )
    return res.data
}


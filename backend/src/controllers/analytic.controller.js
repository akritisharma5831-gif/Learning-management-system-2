import { Course } from "../models/course.model.js"
import { Order } from "../models/order.model.js"
import { User } from "../models/user.model.js"

export const getAnalyitcsData= async()=>{
    try {
        const totalUser = await User.countDocuments().catch(() => 0)
        const totalCourse = await Course.countDocuments().catch(() => 0)

        let totalEntrollments = 0
        let totalRevenue = 0

        try {
            const salesData = await Order.aggregate([
                {
                    $group:{
                        _id:null,
                        totalEntrollments:{$sum:1},
                        totalRevenue:{$sum:'$totalAmount'}
                    }
                }
            ])

            if (salesData && salesData.length > 0) {
                totalEntrollments = salesData[0].totalEntrollments || 0
                totalRevenue = salesData[0].totalRevenue || 0
            }
        } catch (aggError) {
            console.error("Order.aggregate failed in analytics:", aggError)
        }

        return {
            users:totalUser,
            courses:totalCourse,
            totalEntrollments,
            totalRevenue
        }
    } catch (masterError) {
        console.error("getAnalyitcsData master error:", masterError)
        return {
            users: 0,
            courses: 0,
            totalEntrollments: 0,
            totalRevenue: 0
        }
    }
}


// total enrollment hain humarey pass 3
// order 1 value-> 1
// order 2 value-> 1
// order 3 value-> 1

// total enrollment = 3



export const getAnalyticsDataController=async(req,res,next)=>{
    try {
        const data = await getAnalyitcsData()
        return res.status(200).json(data)
    } catch (error) {
        console.error("Error in getAnalyticsDataController:", error)
        next(error)
    }
}



export const dailyEnrollmentData= async(startDate, endDate)=>{
    try {
        const dailyData = await Order.aggregate([
            {
                $match:{
                    createdAt:{
                        $gte:startDate,
                        $lte:endDate
                    }
                }
            },
            {
                $group:{
                    _id:{
                        $dateToString:{format:"%Y-%m-%d", date:"$createdAt"}
                    },
                    enrollments:{$sum:1},
                    revenue:{$sum:"$totalAmount"}
                },
            },
            {$sort:{_id:1}}
        ]).catch(() => [])


        const dateArray = getDatesInRange(startDate,endDate)

        return dateArray.map((date)=>{
            const found = (dailyData || []).find((item)=>item._id===date)
            return{
                date,
                enrollments:found?.enrollments||0,
                revenue:found?.revenue||0
            }
        })
    } catch (error) {
        console.error("Error in dailyEnrollmentData:", error)
        return []
    }
}


function getDatesInRange(startDate, endDate){
    const dates=[]
    let currentDate = new Date(startDate)

    while(currentDate<= endDate){
        dates.push(currentDate.toISOString().split("T")[0]);
        currentDate.setDate(currentDate.getDate()+1)
    }

    return dates
}


export const getDailyAnalytcController=async(req,res,next)=>{
    try {
        const{startDate, endDate}= req.query

        if(!startDate || !endDate){
            return res.status(400).json({
                message:"Date not found"
            })
        }

        const start = new Date(startDate)
        const end = new Date(endDate)


        const data = await dailyEnrollmentData(start, end)

        return res.status(200).json(data)
    } catch (error) {
        console.error("Error in getDailyAnalytcController:", error)
        next(error)
    }
}
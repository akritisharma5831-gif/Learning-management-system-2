import mongoose from "mongoose";

const userSchema  = new mongoose.Schema({
    fullName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },

    password:{
        type:String,
        required:true
    },
    admin:{
        type:Boolean,
        default:false
    },

    purchasedCourse:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Course"
            
        }
    ],
    profilePhoto:{type:String},
    bio:{type:String, default:""},
    title:{type:String, default:"Avid Learner"},
    learningGoal:{type:Number, default:30},
    emailNotifications:{type:Boolean, default:true}
},{timestamps:true})


export const User = mongoose.model("User", userSchema)

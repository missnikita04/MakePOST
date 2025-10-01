
const mongoose=require("mongoose");


const postSchema=mongoose.Schema({
    content:String,
    likes:[{
        type:mongoose.Schema.Types.ObjectId
    }],

    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    },

    date:{
        type:Date,
        default:Date.now,

    },

    post:[{   //arr of id
        type:mongoose.Schema.Types.ObjectId,
        ref:"post"

    }]   
})
module.exports=mongoose.model("post",postSchema);

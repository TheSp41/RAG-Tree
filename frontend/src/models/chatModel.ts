import mongoose,{Schema,Document, models} from "mongoose";
export interface chat extends Document{
    chatName:string,
    document_id:string,
    clerk_id:string,
    createdAt:Date
}
const chatSchema:Schema<chat>=new mongoose.Schema({
    chatName:{
        type:String,
        required:true
    },
    document_id:{
        type:String,
        required:true
    },
    clerk_id:{
        type:String,
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now,
        required:true
    }    
})
const chatModel=models.Chat as mongoose.Model<chat> || mongoose.model<chat>('Chat',chatSchema)
export default chatModel 
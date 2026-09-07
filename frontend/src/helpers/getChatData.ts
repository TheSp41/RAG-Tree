import dbConnect from "@/lib/dbConfig";
import chatModel from "@/models/chatModel";
import { PipelineStage } from "mongoose";
export async function getUserChats(clerkId: string) {
    dbConnect()
  try {
    const pipeline:PipelineStage[] = [
      {
        $match: {
          clerk_id: clerkId,
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $project: {
          _id: 0, 
          id: { $toString: "$_id" }, 
          title: "$chatName",
          document_id: 1, 
          createdAt: 1,
        },
      },
    ];

    const chats = await chatModel.aggregate(pipeline);
    return {success:true,message:"data retrieved",data:chats}
    
  } catch (error) {
    return {success:false,message:"failed to get chats"}
  }
}
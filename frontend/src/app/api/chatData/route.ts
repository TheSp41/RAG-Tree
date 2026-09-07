import { getUserChats } from "@/helpers/getChatData";
import dbConnect from "@/lib/dbConfig";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
export const GET=async (request:Request)=>{
    dbConnect()
    try{
        const { userId } =await  auth();
        if (!userId) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }
        const aggregatedData =await getUserChats(userId)
        if(!aggregatedData.success){
            return NextResponse.json(
            { message: 'Couldnt fetch records', success: false },
            { status: 500 });
        }
        return NextResponse.json(
            { message: 'Data fetched successfully', success: true,data:aggregatedData.data },
            { status: 200 })
    }
    catch(err:any){
        console.log(err)
        return NextResponse.json(
                { message: err.message, success: false },
                { status: 500 });
    }
}
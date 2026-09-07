import { NextRequest, NextResponse } from "next/server";

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL;
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentId } = body;
    if (!documentId) {
      return NextResponse.json({ message: 'Doc_id is required', success: false },{ status: 400 });
    }
    const pythonResponse = await fetch(`${PYTHON_BACKEND_URL}/api/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId }),
    });
    const data = await pythonResponse.json();
    if (!pythonResponse.ok) {
      return NextResponse.json(
        { success: false, ...data }, 
        { status: pythonResponse.status }
      );
    }
    return NextResponse.json({ questions: data, message: 'Success', success: true },{ status: 200 });
  } catch (error: any) {
    console.log(error)
    return NextResponse.json({ message: 'Server error', success: false },{ status: 500 });
  }
}
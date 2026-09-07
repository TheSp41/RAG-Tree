import { NextRequest, NextResponse } from "next/server";

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentId, text } = body;

    if (!documentId || !text) {
      return NextResponse.json(
        { success: false, detail: { code: "BAD_REQUEST", message: "'documentId' and text is required." } },
        { status: 400 }
      );
    }

    const pythonResponse = await fetch(`${PYTHON_BACKEND_URL}/api/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId, text }),
    });

    if (!pythonResponse.ok) {
      const errorText = await pythonResponse.text();
      return NextResponse.json(
        { success: false, message: errorText }, 
        { status: pythonResponse.status }
      );
    }

    // THE FIX: Return the raw stream directly to your frontend React component
    return new NextResponse(pythonResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });

  } catch (error: any) {
    console.log(error);
    return NextResponse.json(
      { message: 'Server error', success: false },
      { status: 500 }
    );
  }
}
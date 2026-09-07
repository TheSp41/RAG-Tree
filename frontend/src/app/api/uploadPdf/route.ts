import { NextRequest, NextResponse } from "next/server";

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { detail: { code: "BAD_REQUEST", message: "No file found in the request." } },
        { status: 400 }
      );
    }

    // The Python backend expects multipart/form-data, so we forward it.
    const pythonResponse = await fetch(`${PYTHON_BACKEND_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });

    if (!pythonResponse.ok) {
      // If the response is not OK, the body might not be JSON.
      // Read it as text to avoid parsing errors.
      const errorText = await pythonResponse.text();
      const data = { detail: { code: "PYTHON_BACKEND_ERROR", message: errorText || "An unknown error occurred in the Python backend." } };
      return NextResponse.json(data, { status: pythonResponse.status });
    }

    const data = await pythonResponse.json();
    return NextResponse.json(data, { status: 200 });

  } catch (error: any) {
    return NextResponse.json(
      { detail: { code: "INTERNAL_ERROR", message: error.message || "Failed to process file upload." } },
      { status: 500 }
    );
  }
}
// ```ts
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  const body = await request.json();

  // --- Vapi tool-calls payload support ---
  // Vapi sends: { message: { type:"tool-calls", toolCallList:[ { id, function:{ name, arguments } } ] } }
  const toolCall = body?.message?.toolCallList?.[0];
  const toolCallId: string | undefined = toolCall?.id;
  const args = toolCall?.function?.arguments;

  // Support both:
  // 1) Vapi tool-calls payload  -> use args
  // 2) Your HTTPie flat payload -> use body directly
  const input = args ?? body;

  const { type, role, level, techstack, amount, userid } = input ?? {};

  const missing =
    !type || !role || !level || !techstack || !amount;

  if (missing) {
    const result = {
      success: false,
      message:
        "Missing required fields: type, role, level, techstack, amount",
      received: { type, role, level, techstack, amount, userid },
    };

    // If called by Vapi tool -> must return results[] with toolCallId
    if (toolCallId) {
      return Response.json(
        { results: [{ toolCallId, result }] },
        { status: 200 }
      );
    }

    // If called directly (HTTPie) -> normal response
    return Response.json(result, { status: 400 });
  }

  try {
    const { text: questions } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Prepare questions for a job interview.
The job role is ${role}.
The job experience level is ${level}.
The tech stack used in the job is: ${techstack}.
The focus between behavioural and technical questions should lean towards: ${type}.
The amount of questions required is: ${amount}.
Please return only the questions, without any additional text.
The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
Return the questions formatted like this:
["Question 1", "Question 2", "Question 3"]`,
    });

    const interview = {
      role,
      type,
      level,
      techstack: String(techstack).split(",").map((s) => s.trim()).filter(Boolean),
      questions: JSON.parse(questions),
      userId: userid ?? "unknown",
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("interviews").add(interview);

    const result = {
      success: true,
      interviewId: docRef.id,
    };

    if (toolCallId) {
      return Response.json(
        { results: [{ toolCallId, result }] },
        { status: 200 }
      );
    }

    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("Error:", error);

    const result = {
      success: false,
      error: String(error),
    };

    // For Vapi tool calls, return 200 with a tool result so the assistant can proceed
    if (toolCallId) {
      return Response.json(
        { results: [{ toolCallId, result }] },
        { status: 200 }
      );
    }

    return Response.json(result, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}

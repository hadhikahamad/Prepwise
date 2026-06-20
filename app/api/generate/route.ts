import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function POST(req: Request) {
  try {
    const { subject, topics, examDate, studyHours, difficulty } = await req.json();

    if (!subject || !topics || !examDate) {
      return NextResponse.json(
        { error: "Subject, topics, and exam date are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API Key is not configured on the server. Please check your .env.local file." },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey });

    // Calculate days remaining
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(examDate);
    exam.setHours(0, 0, 0, 0);
    const timeDiff = exam.getTime() - today.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysLeft < 0) {
      return NextResponse.json(
        { error: "The exam date cannot be in the past. Please select today or a future date." },
        { status: 400 }
      );
    }

    // Set fallback values if hours or difficulty are omitted
    const hours = studyHours || 2;
    const pace = difficulty || "Balanced";

    const prompt = `You are a world-class study planner assistant. Create a highly structured, personalized study plan in Markdown format.
Subject: ${subject}
Core Topics to cover: ${topics}
Time remaining: ${daysLeft === 0 ? "Exam is TODAY!" : `${daysLeft} days`} (Exam date: ${exam.toLocaleDateString()})
Study hours available: ${hours} hours per day
Pace / Intensity level: ${pace}

Rules:
1. Divide the preparation logically over the next ${daysLeft === 0 ? "1" : daysLeft} days.
2. Provide a structured timeline with concrete goals for each phase (e.g., Phase 1: Core Concept Acquisition, Phase 2: Active Recall & Practice, Phase 3: Final Consolidation).
3. Include specific sub-topics to cover, estimated time allocation per session, and active recall suggestions.
4. Adapt the depth and density according to the pace ("Relaxed", "Balanced", "Intense").
5. Format the plan using clear Markdown headings (## and ###), bullet points (-), and bold key concepts (**). Avoid using # (h1) as it conflicts with page layouts.
6. End with a "Final Review & Exam Day Checklist".
7. Keep it concise, motivational, and directly actionable. Do not write filler text.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a professional study coordinator and academic success coach. You provide concise, highly structured, clear, and actionable study schedules in clean Markdown.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.5,
      max_tokens: 2048,
    });

    const plan = completion.choices[0]?.message?.content;
    if (!plan) {
      throw new Error("No plan content received from Groq LLM.");
    }

    return NextResponse.json({ plan });
  } catch (error: any) {
    console.error("API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || String(error) },
      { status: 500 }
    );
  }
}
import os
import json
import re
import requests
from app.config import GEMINI_API_KEY


def call_gemini_api(prompt: str, system_instruction: str = None) -> str | None:
    """
    Calls Google Gemini API via official REST endpoint using GEMINI_API_KEY.
    Returns generated text or None if API key is not configured or fails.
    """
    if not GEMINI_API_KEY:
        return None

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    headers = {"Content-Type": "application/json"}

    contents = []
    if system_instruction:
        contents.append({
            "role": "user",
            "parts": [{"text": f"SYSTEM INSTRUCTION: {system_instruction}\n\nUSER PROMPT: {prompt}"}]
        })
    else:
        contents.append({
            "role": "user",
            "parts": [{"text": prompt}]
        })

    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 1024
        }
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=12)
        if response.status_code == 200:
            result = response.json()
            candidates = result.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    return parts[0].get("text", "")
        return None
    except Exception as e:
        print(f"Gemini API invocation error: {e}")
        return None


def generate_ai_resume_suggestions(resume_text: str, student_skills: str = "") -> dict:
    """
    Generates tailored resume suggestions, improvement tips, and rewritten professional summaries.
    Uses Gemini when key is present, with a reliable heuristic fallback.
    """
    prompt = f"""
You are an expert ATS recruitment advisor and technical career coach.
Analyze the following resume and technical skills:
Skills: {student_skills}
Resume Content:
{resume_text[:2500]}

Provide actionable improvement feedback in valid JSON with these keys:
- "strengths": list of 3-4 strengths
- "missing_keywords": list of 4-6 high-value industry keywords they should consider adding
- "suggestions": list of 3-4 specific actionable bullet points to improve ATS score
- "summary_improvement": an improved 2-3 sentence professional summary based strictly on their real skills. Do not invent fake experience.
"""

    gemini_resp = call_gemini_api(prompt)
    if gemini_resp:
        try:
            # Extract JSON from response
            json_match = re.search(r"\{.*\}", gemini_resp, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(0))
        except Exception:
            pass

    # High-quality fallback rule engine
    strengths = [
        "Well-structured resume with identifiable technical skill set",
        "Clear educational background and contact details",
        "Direct practical project exposure"
    ]

    missing_keywords = ["Unit Testing", "CI/CD Pipelines", "System Design", "Agile / Scrum", "RESTful Architecture"]
    if "docker" not in resume_text.lower():
        missing_keywords.append("Docker")
    if "git" not in resume_text.lower():
        missing_keywords.append("Version Control (Git)")

    suggestions = [
        "Quantify your project achievements using metrics (e.g., 'improved query latency by 35%').",
        "Ensure every key technical skill listed in your profile is demonstrated in at least one project bullet point.",
        "Add relevant coursework or certifications to increase keyword density for automated ATS screeners."
    ]

    summary_improvement = (
        f"Goal-driven engineer with hands-on expertise in {student_skills or 'modern web development'}. "
        "Experienced in architecting clean, maintainable systems and deploying scalable digital solutions."
    )

    return {
        "strengths": strengths,
        "missing_keywords": missing_keywords[:6],
        "suggestions": suggestions,
        "summary_improvement": summary_improvement
    }

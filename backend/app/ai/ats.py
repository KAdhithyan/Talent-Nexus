import re
from app.ai.gemini_service import generate_ai_resume_suggestions


ACTION_VERBS = [
    "developed", "engineered", "implemented", "designed", "architected", "optimized",
    "built", "created", "led", "managed", "deployed", "integrated", "automated",
    "reduced", "increased", "spearheaded", "maintained", "analyzed"
]

CORE_ATS_KEYWORDS = [
    "agile", "scrum", "git", "rest", "api", "database", "sql", "testing",
    "cloud", "ci/cd", "docker", "algorithms", "data structures", "system design"
]


def calculate_ats_score(resume_text: str, extracted_data: dict) -> dict:
    """
    Computes a transparent, explainable ATS score (0-100) with a categorized breakdown.
    Does not invent data; strictly inspects extracted resume content.
    """
    text_lower = resume_text.lower()
    
    # 1. Skills Score (0 - 25)
    skills_str = extracted_data.get("skills") or ""
    skill_list = [s.strip() for s in skills_str.split(",") if s.strip()] if skills_str else []
    skill_count = len(skill_list)

    if skill_count >= 10:
        skills_score = 25
    elif skill_count >= 6:
        skills_score = 20
    elif skill_count >= 3:
        skills_score = 15
    elif skill_count >= 1:
        skills_score = 10
    else:
        skills_score = 4

    # 2. Education Score (0 - 20)
    education_score = 0
    if extracted_data.get("degree"):
        education_score += 8
    if extracted_data.get("college"):
        education_score += 6
    if extracted_data.get("branch"):
        education_score += 4
    if extracted_data.get("graduation_year"):
        education_score += 2

    # 3. Experience & Projects Score (0 - 25)
    exp_score = 0
    projects = extracted_data.get("projects") or []
    experience = extracted_data.get("experience") or []

    if projects or re.search(r"\b(project|projects)\b", text_lower):
        exp_score += 13
    if experience or re.search(r"\b(internship|experience|work experience)\b", text_lower):
        exp_score += 12
    elif projects:
        # Extra points for extensive project descriptions if no formal experience
        exp_score += 7

    # 4. Keywords & Action Verbs (0 - 15)
    verbs_found = [verb for verb in ACTION_VERBS if re.search(rf"\b{verb}\b", text_lower)]
    keywords_found = [kw for kw in CORE_ATS_KEYWORDS if re.search(rf"\b{kw}\b", text_lower)]

    kw_points = min(8, len(keywords_found) * 2)
    verb_points = min(7, len(verbs_found) * 1)
    keywords_score = kw_points + verb_points

    # 5. Structure & Completeness (0 - 15)
    structure_score = 0
    if extracted_data.get("email"):
        structure_score += 3
    if extracted_data.get("phone"):
        structure_score += 3
    if extracted_data.get("github") or extracted_data.get("linkedin"):
        structure_score += 3
    if extracted_data.get("about"):
        structure_score += 3
    if len(resume_text.splitlines()) >= 20:
        structure_score += 3

    # Total Score capped at 100
    overall_score = min(100, skills_score + education_score + exp_score + keywords_score + structure_score)

    # Derive strengths & missing keywords
    ai_suggestions = generate_ai_resume_suggestions(resume_text, skills_str)
    
    strengths = []
    if skills_score >= 20:
        strengths.append(f"Strong technical skill density ({skill_count} relevant technologies detected).")
    if education_score >= 15:
        strengths.append(f"Clear educational credentials ({extracted_data.get('degree') or 'Degree'} in {extracted_data.get('branch') or 'relevant field'}).")
    if verbs_found:
        strengths.append(f"Good use of professional action verbs ({', '.join(verbs_found[:3])}).")
    if extracted_data.get("github") or extracted_data.get("portfolio"):
        strengths.append("Verified online developer presence (GitHub / Portfolio links).")
    if not strengths:
        strengths = ai_suggestions.get("strengths", ["Contact information clearly identifiable."])

    quality_indicators = {
        "format": "ATS-friendly plain text extractable",
        "contact_info": "Complete" if (extracted_data.get("email") and extracted_data.get("phone")) else "Incomplete",
        "action_verbs": f"{len(verbs_found)} action verbs identified",
        "links": "Linked" if (extracted_data.get("linkedin") or extracted_data.get("github")) else "No external links"
    }

    return {
        "overall_score": overall_score,
        "breakdown": {
            "skills_score": skills_score,
            "education_score": education_score,
            "experience_score": exp_score,
            "keywords_score": keywords_score,
            "structure_score": structure_score
        },
        "strengths": strengths,
        "missing_keywords": ai_suggestions.get("missing_keywords", []),
        "suggestions": ai_suggestions.get("suggestions", []),
        "quality_indicators": quality_indicators
    }


def match_resume_against_job(resume_text: str, job_description: str, required_skills_str: str) -> dict:
    """
    Compares a candidate's resume with a target job description and returns match % and keyword gaps.
    """
    resume_lower = resume_text.lower()
    
    # Parse required skills
    req_skills = [s.strip() for s in re.split(r"[,/|;]", required_skills_str) if s.strip()]
    if not req_skills:
        req_skills = ["Python", "JavaScript", "SQL", "Git"]

    matched = []
    missing = []

    for skill in req_skills:
        escaped = re.escape(skill.lower())
        if re.search(rf"\b{escaped}\b", resume_lower):
            matched.append(skill)
        else:
            missing.append(skill)

    skill_ratio = len(matched) / len(req_skills) if req_skills else 0.5
    match_score = int(skill_ratio * 70 + (25 if "degree" in resume_lower or "b.tech" in resume_lower else 15))
    match_score = max(20, min(98, match_score))

    explanation = (
        f"Matched {len(matched)} of {len(req_skills)} primary skills required for this position."
    )

    return {
        "match_score": match_score,
        "matched_skills": matched,
        "missing_skills": missing,
        "explanation": explanation
    }

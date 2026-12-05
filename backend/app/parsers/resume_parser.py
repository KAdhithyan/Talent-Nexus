import os
import re
import fitz  # PyMuPDF
import spacy

try:
    import docx
except ImportError:
    docx = None

# Load SpaCy small English model
try:
    nlp = spacy.load("en_core_web_sm")
except Exception:
    nlp = None


# -------------------------------------------------------------
# Text Extraction Helpers (PDF, DOCX, DOC)
# -------------------------------------------------------------

def extract_pdf_text(file_path: str) -> str:
    """Extract full text from a PDF file using PyMuPDF."""
    text_content = []
    doc = fitz.open(file_path)
    for page in doc:
        page_text = page.get_text()
        if page_text:
            text_content.append(page_text)
    doc.close()
    return "\n".join(text_content)


def extract_docx_text(file_path: str) -> str:
    """Extract full text from a DOCX file including paragraphs and tables."""
    if docx is None:
        raise RuntimeError("python-docx is not installed.")

    doc = docx.Document(file_path)
    text_parts = []

    # Paragraphs
    for p in doc.paragraphs:
        if p.text.strip():
            text_parts.append(p.text.strip())

    # Tables
    for table in doc.tables:
        for row in table.rows:
            row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_texts:
                text_parts.append(" | ".join(dict.fromkeys(row_texts)))  # deduplicate merged cells

    return "\n".join(text_parts)


def extract_doc_text(file_path: str) -> str:
    """
    Handle legacy .doc files explicitly.
    Attempts extraction from text/RTF or strings, with graceful messaging.
    """
    try:
        with open(file_path, "rb") as f:
            content = f.read()

        # Check if it's actually an RTF file saved as .doc
        if content.startswith(b"{\\rtf"):
            # Clean basic RTF tags
            rtf_text = content.decode("latin-1", errors="ignore")
            clean_text = re.sub(r"\\[a-zA-Z0-9]+", " ", rtf_text)
            clean_text = re.sub(r"[{}]", " ", clean_text)
            return clean_text.strip()

        # Check if it is a Word 97-2003 binary file (starts with OLE signature \xd0\xcf\x11\xe0)
        # Extract readable string sequences
        ascii_strings = re.findall(rb"[\x20-\x7E\r\n\t]{4,}", content)
        if ascii_strings:
            decoded = [s.decode("latin-1", errors="ignore") for s in ascii_strings]
            return "\n".join(decoded)

        return ""
    except Exception as e:
        raise ValueError(
            f"Legacy .doc file could not be parsed: {str(e)}. "
            "Please convert the resume to .docx or .pdf for full accuracy."
        )


def extract_resume_text(file_path: str) -> str:
    """
    Extracts text from PDF, DOCX, or DOC resume files.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Resume file not found: {file_path}")

    _, ext = os.path.splitext(file_path.lower())

    if ext == ".pdf":
        return extract_pdf_text(file_path)
    elif ext == ".docx":
        return extract_docx_text(file_path)
    elif ext == ".doc":
        return extract_doc_text(file_path)
    elif ext == ".txt":
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    else:
        raise ValueError(f"Unsupported resume file extension: {ext}. Only PDF, DOCX, and DOC are supported.")


# -------------------------------------------------------------
# Comprehensive Vocabularies & Patterns
# -------------------------------------------------------------

TECH_SKILLS = [
    # Languages
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "C", "Go", "Golang", "Rust",
    "PHP", "Ruby", "Swift", "Kotlin", "Dart", "R", "SQL", "HTML", "HTML5", "CSS", "CSS3",
    # Frontend
    "React", "React.js", "Next.js", "Vue", "Vue.js", "Angular", "Svelte", "Redux", "Zustand",
    "Tailwind CSS", "Bootstrap", "Material UI", "Chakra UI", "Sass", "SCSS", "jQuery",
    # Backend
    "FastAPI", "Flask", "Django", "Node.js", "Express", "Express.js", "NestJS", "Spring",
    "Spring Boot", ".NET", "ASP.NET", "Ruby on Rails", "REST API", "GraphQL", "gRPC", "Microservices",
    # Databases
    "PostgreSQL", "MySQL", "MongoDB", "SQLite", "Redis", "Oracle", "Cassandra", "DynamoDB",
    "Elasticsearch", "Firebase", "Supabase", "Prisma", "SQLAlchemy",
    # Cloud & DevOps
    "AWS", "Amazon Web Services", "Microsoft Azure", "Azure", "Google Cloud", "GCP",
    "Docker", "Kubernetes", "CI/CD", "Git", "GitHub", "GitLab", "Jenkins", "Linux",
    "Terraform", "Nginx", "Ansible",
    # AI / ML / Data Science
    "Machine Learning", "Deep Learning", "Artificial Intelligence", "NLP",
    "Natural Language Processing", "Computer Vision", "TensorFlow", "PyTorch", "Keras",
    "Scikit-learn", "Pandas", "NumPy", "OpenCV", "spaCy", "NLTK", "Hugging Face", "LLMs",
    # Core CS
    "Data Structures", "Algorithms", "Object Oriented Programming", "OOP", "DBMS",
    "Operating Systems", "Computer Networks", "System Design",
    # Testing & Tools
    "Jest", "Pytest", "Postman", "Swagger", "Jira", "Vite", "Webpack"
]

SOFT_SKILLS = [
    "Problem Solving", "Critical Thinking", "Communication", "Leadership", "Teamwork",
    "Collaboration", "Time Management", "Adaptability", "Agile", "Scrum", "Work Ethic"
]

DEGREE_PATTERNS = [
    (r"\bB\.?\s*Tech(?:\.|\b|\s+(?:in|of))", "B.Tech"),
    (r"\bB\.?\s*E(?:\.|\b|\s+(?:in|of))", "B.E"),
    (r"\bBachelor of Technology\b", "B.Tech"),
    (r"\bBachelor of Engineering\b", "B.E"),
    (r"\bBachelor of Science\b", "B.Sc"),
    (r"\bB\.?\s*Sc(?:\.|\b)", "B.Sc"),
    (r"\bB\.?\s*C\.?\s*A(?:\.|\b)", "BCA"),
    (r"\bBachelor of Computer Applications\b", "BCA"),
    (r"\bM\.?\s*Tech(?:\.|\b)", "M.Tech"),
    (r"\bM\.?\s*E(?:\.|\b)", "M.E"),
    (r"\bMaster of Technology\b", "M.Tech"),
    (r"\bMaster of Science\b", "M.Sc"),
    (r"\bM\.?\s*Sc(?:\.|\b)", "M.Sc"),
    (r"\bM\.?\s*C\.?\s*A(?:\.|\b)", "MCA"),
    (r"\bMaster of Computer Applications\b", "MCA"),
    (r"\bM\.?\s*B\.?\s*A(?:\.|\b)", "MBA"),
    (r"\bPh\.?\s*D(?:\.|\b)", "Ph.D"),
    (r"\bDiploma\b", "Diploma")
]

BRANCH_PATTERNS = [
    (r"Computer Science and Engineering", "Computer Science and Engineering"),
    (r"Computer Science", "Computer Science"),
    (r"Information Technology", "Information Technology"),
    (r"Artificial Intelligence and Machine Learning", "Artificial Intelligence & Machine Learning"),
    (r"Artificial Intelligence and Data Science", "Artificial Intelligence & Data Science"),
    (r"Artificial Intelligence", "Artificial Intelligence"),
    (r"Data Science", "Data Science"),
    (r"Software Engineering", "Software Engineering"),
    (r"Cyber Security", "Cyber Security"),
    (r"Electronics and Communication Engineering", "Electronics and Communication"),
    (r"Electronics & Communication", "Electronics and Communication"),
    (r"\bECE\b", "Electronics and Communication"),
    (r"Electrical and Electronics Engineering", "Electrical and Electronics"),
    (r"Electrical & Electronics", "Electrical and Electronics"),
    (r"\bEEE\b", "Electrical and Electronics"),
    (r"Mechanical Engineering", "Mechanical Engineering"),
    (r"Civil Engineering", "Civil Engineering")
]


# -------------------------------------------------------------
# Section Segmentation Helper
# -------------------------------------------------------------

SECTION_HEADERS = {
    "education": [r"^education", r"^academic background", r"^academic qualifications", r"^academics"],
    "experience": [r"^experience", r"^work experience", r"^employment", r"^internships?", r"^work history"],
    "skills": [r"^technical skills", r"^skills", r"^technologies", r"^core competencies", r"^skill set"],
    "projects": [r"^projects", r"^key projects", r"^academic projects", r"^personal projects"],
    "certifications": [r"^certifications?", r"^licenses", r"^achievements", r"^awards", r"^honors"],
    "summary": [r"^summary", r"^professional summary", r"^profile", r"^career objective", r"^about me", r"^executive summary"]
}


def segment_sections(text: str) -> dict:
    """
    Split resume text into sections based on recognized headers.
    """
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    sections = {
        "header": [],
        "education": [],
        "experience": [],
        "skills": [],
        "projects": [],
        "certifications": [],
        "summary": []
    }

    current_section = "header"

    for line in lines:
        lower_line = line.lower()
        matched_section = None

        # Check if line looks like a header (short length, standalone)
        if len(line) < 45:
            for sec_name, patterns in SECTION_HEADERS.items():
                for pat in patterns:
                    if re.search(pat, lower_line):
                        matched_section = sec_name
                        break
                if matched_section:
                    break

        if matched_section:
            current_section = matched_section
        else:
            sections[current_section].append(line)

    return sections


# -------------------------------------------------------------
# Information Extractors
# -------------------------------------------------------------

def extract_name(text: str, header_lines: list) -> tuple[str | None, str | None]:
    """
    Extract first_name and last_name with high precision.
    Prioritizes top lines before headings, filters noise, and uses spaCy entity recognition.
    """
    candidate_lines = header_lines[:6] if header_lines else text.splitlines()[:8]

    blacklist_words = [
        "resume", "curriculum", "vitae", "cv", "page", "phone", "email", "address",
        "github", "linkedin", "contact", "developer", "engineer", "student", "profile"
    ]

    for line in candidate_lines:
        line_clean = line.strip()
        if not line_clean or len(line_clean) > 50:
            continue
        if "@" in line_clean or "http" in line_clean or "www." in line_clean:
            continue
        if any(w in line_clean.lower() for w in blacklist_words):
            continue
        if re.search(r"\d", line_clean):
            continue

        # Check with spaCy if available
        if nlp:
            doc = nlp(line_clean)
            for ent in doc.ents:
                if ent.label_ == "PERSON":
                    parts = ent.text.strip().split()
                    if 1 <= len(parts) <= 4:
                        first = parts[0]
                        last = " ".join(parts[1:]) if len(parts) > 1 else ""
                        return first, last

        # Fallback regex pattern for clean capitalized names (2 to 3 words)
        words = line_clean.split()
        if 2 <= len(words) <= 3 and all(w.isalpha() and w[0].isupper() for w in words):
            return words[0], " ".join(words[1:])

    # Broad spaCy search in first 200 characters
    if nlp:
        doc = nlp(text[:400])
        for ent in doc.ents:
            if ent.label_ == "PERSON":
                parts = ent.text.strip().split()
                if len(parts) >= 2 and not any(w in ent.text.lower() for w in blacklist_words):
                    return parts[0], " ".join(parts[1:])

    return None, None


def extract_email(text: str) -> str | None:
    match = re.search(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b", text)
    if match:
        email = match.group().strip()
        # Filter common placeholders
        if not any(dummy in email.lower() for dummy in ["example.com", "yourname", "email@"]):
            return email
    return None


def extract_phone(text: str) -> str | None:
    # Pattern matching international and local phone numbers
    patterns = [
        r"(?:\+?\d{1,3}[\s-]?)?\(?\d{3,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{3,6}",
        r"\b\d{10}\b"
    ]
    for pattern in patterns:
        for match in re.finditer(pattern, text):
            candidate = match.group().strip()
            digits_only = re.sub(r"\D", "", candidate)
            # Valid phone length
            if 10 <= len(digits_only) <= 14:
                # Avoid matching date ranges like 20202024
                if not (digits_only.startswith("20") and len(digits_only) == 8):
                    return candidate
    return None


def extract_links(text: str) -> tuple[str | None, str | None, str | None]:
    linkedin = None
    github = None
    portfolio = None

    # LinkedIn
    li_match = re.search(r"(https?://(?:www\.)?linkedin\.com/in/[a-zA-Z0-9_\-\./]+)", text, re.IGNORECASE)
    if li_match:
        linkedin = li_match.group(1).rstrip("./,")
    else:
        li_short = re.search(r"\blinkedin\.com/in/([a-zA-Z0-9_\-\./]+)", text, re.IGNORECASE)
        if li_short:
            linkedin = f"https://www.linkedin.com/in/{li_short.group(1).rstrip('./,')}"

    # GitHub
    gh_match = re.search(r"(https?://(?:www\.)?github\.com/[a-zA-Z0-9_\-\./]+)", text, re.IGNORECASE)
    if gh_match:
        url = gh_match.group(1).rstrip("./,")
        if not any(url.endswith(x) for x in ["/repositories", "/stars", "/followers"]):
            github = url
    else:
        gh_short = re.search(r"\bgithub\.com/([a-zA-Z0-9_\-\./]+)", text, re.IGNORECASE)
        if gh_short:
            github = f"https://github.com/{gh_short.group(1).rstrip('./,')}"

    # Portfolio
    urls = re.findall(r"https?://[a-zA-Z0-9.\-_]+\.[a-zA-Z]{2,}(?:/[^\s]*)?", text)
    ignored_domains = [
        "linkedin.com", "github.com", "google.com", "gmail.com", "w3schools.com",
        "medium.com", "leetcode.com", "hackerrank.com", "geeksforgeeks.org",
        "stackoverflow.com", "npmjs.com", "pypi.org"
    ]
    for url in urls:
        clean_url = url.rstrip("./,)")
        if not any(domain in clean_url.lower() for domain in ignored_domains):
            portfolio = clean_url
            break

    return linkedin, github, portfolio


def extract_degree(text: str) -> str | None:
    for pattern, name in DEGREE_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            return name
    return None


def extract_branch(text: str) -> str | None:
    for pattern, name in BRANCH_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            return name
    return None


def extract_college(text: str, education_lines: list) -> str | None:
    """
    Search in education lines and entire text for institution names.
    """
    search_lines = education_lines if education_lines else text.splitlines()

    college_keywords = [
        "Institute of Technology", "College of Engineering", "University",
        "Institute of Science", "Academy", "Polytechnic", "School of Engineering",
        "IIT", "NIT", "BITS", "IIIT", "SRM", "VIT", "Anna University"
    ]

    for line in search_lines:
        line_clean = line.strip()
        if len(line_clean) > 90 or len(line_clean) < 5:
            continue
        for kw in college_keywords:
            if re.search(rf"\b{re.escape(kw)}\b", line_clean, re.IGNORECASE):
                # Clean line (remove GPA, dates, or Degree in same line)
                cleaned = re.sub(r"\b(20\d{2}|CGPA|GPA|Percentage|\d{1,2}\.\d{1,2}).*", "", line_clean, flags=re.IGNORECASE)
                cleaned = cleaned.strip(" ,-|–—")
                if len(cleaned) >= 4:
                    return cleaned

    # Regex search across text for Capitalized Institution pattern
    pattern = r"([A-Z][a-zA-Z\s&.,'-]+(?:Institute of Technology|College of Engineering|University|College|Institute)[\w\s,.-]*)"
    match = re.search(pattern, text)
    if match:
        result = match.group(1).strip()
        if len(result) < 80:
            return result

    return None


def extract_graduation_year(text: str, education_lines: list) -> str | None:
    search_text = " ".join(education_lines) if education_lines else text

    # Look for year range like 2020 - 2024 (taking the completion year)
    range_match = re.search(r"\b20\d{2}\s*[-–—to]+\s*(20\d{2})\b", search_text, re.IGNORECASE)
    if range_match:
        return range_match.group(1)

    # Look for explicit passing/graduation year
    grad_match = re.search(r"(?:graduation|passing|batch|completion|expected)?\s*[:=\-]?\s*\b(20[1-3][0-9])\b", search_text, re.IGNORECASE)
    if grad_match:
        return grad_match.group(1)

    # General search for plausible graduation years (2018-2032)
    years = re.findall(r"\b(20[1-3][0-9])\b", search_text)
    if years:
        # Return the latest year mentioned in education
        return max(years)

    return None


def extract_cgpa(text: str, education_lines: list) -> str | None:
    search_text = " ".join(education_lines) if education_lines else text

    # Pattern for CGPA / GPA out of 10 or 4
    cgpa_match = re.search(
        r"(?:cgpa|gpa|score|grade)\s*[:=\-]?\s*([0-9]\.[0-9]{1,2}|10(?:\.0)?)\s*(?:/\s*(?:10|4)(?:\.0)?)?",
        search_text,
        re.IGNORECASE
    )
    if cgpa_match:
        return cgpa_match.group(1)

    # Percentage pattern
    pct_match = re.search(r"\b([5-9][0-9](?:\.[0-9]{1,2})?)\s*%", search_text)
    if pct_match:
        return f"{pct_match.group(1)}%"

    return None


def extract_skills(text: str, skills_lines: list) -> str | None:
    search_text = " " + " ".join(skills_lines) + " " if skills_lines else " " + text + " "
    found_skills = []

    for skill in TECH_SKILLS:
        # Exact word match boundary handling special characters like C++, C#, .NET
        escaped = re.escape(skill)
        if skill in ["C++", "C#", ".NET"]:
            pattern = rf"(?:^|[\s,;/|]){escaped}(?:[\s,;/|]|$)"
        else:
            pattern = rf"\b{escaped}\b"

        if re.search(pattern, search_text, re.IGNORECASE):
            # Avoid duplicate variations like React and React.js
            canonical = skill.replace(".js", "") if skill.endswith(".js") and skill != "Node.js" else skill
            if canonical not in found_skills:
                found_skills.append(canonical)

    if found_skills:
        return ", ".join(found_skills)
    return None


def extract_about(sections: dict) -> str | None:
    summary_lines = sections.get("summary", [])
    if summary_lines:
        about_text = " ".join(summary_lines)
        if len(about_text.strip()) > 20:
            return about_text.strip()[:600]

    return None


# -------------------------------------------------------------
# Main Extraction Entrypoint
# -------------------------------------------------------------

def extract_resume_data(file_path: str) -> dict:
    """
    Parses resume text from file and extracts structured information.
    Returns a dictionary of extracted fields without fabricating data.
    """
    text = extract_resume_text(file_path)

    sections = segment_sections(text)

    first_name, last_name = extract_name(text, sections.get("header", []))
    email = extract_email(text)
    phone = extract_phone(text)
    linkedin, github, portfolio = extract_links(text)

    education_lines = sections.get("education", [])
    degree = extract_degree(text)
    branch = extract_branch(text)
    college = extract_college(text, education_lines)
    grad_year = extract_graduation_year(text, education_lines)
    cgpa = extract_cgpa(text, education_lines)

    skills = extract_skills(text, sections.get("skills", []))
    about = extract_about(sections)

    # Structured representation
    data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "phone": phone,
        "college": college,
        "degree": degree,
        "branch": branch,
        "cgpa": cgpa,
        "graduation_year": grad_year,
        "skills": skills,
        "linkedin": linkedin,
        "github": github,
        "portfolio": portfolio,
        "about": about,
        "experience": sections.get("experience", [])[:5] if sections.get("experience") else None,
        "projects": sections.get("projects", [])[:5] if sections.get("projects") else None,
        "certifications": sections.get("certifications", [])[:5] if sections.get("certifications") else None
    }

    return data

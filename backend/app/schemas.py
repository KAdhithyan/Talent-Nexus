from pydantic import BaseModel, EmailStr


# -----------------------------
# Student Schemas
# -----------------------------

class StudentRegister(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    college: str | None = None
    graduation_year: str | None = None


class StudentLogin(BaseModel):
    email: EmailStr
    password: str


# -----------------------------
# Recruiter Schemas
# -----------------------------

class RecruiterRegister(BaseModel):
    company_name: str
    recruiter_name: str
    designation: str
    email: EmailStr
    password: str


class RecruiterLogin(BaseModel):
    email: EmailStr
    password: str



# -----------------------------
# Student Profile Schemas
# -----------------------------

class StudentProfileUpdate(BaseModel):
    phone: str | None = None
    college: str | None = None
    degree: str | None = None
    branch: str | None = None
    cgpa: str | None = None
    graduation_year: str | None = None
    skills: str | None = None
    linkedin: str | None = None
    github: str | None = None
    portfolio: str | None = None
    about: str | None = None


class StudentProfileResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str

    phone: str | None = None
    college: str | None = None
    degree: str | None = None
    branch: str | None = None
    cgpa: str | None = None
    graduation_year: str | None = None
    skills: str | None = None
    linkedin: str | None = None
    github: str | None = None
    portfolio: str | None = None
    about: str | None = None

    class Config:
        from_attributes = True


# -----------------------------
# Resume & Parsing Schemas
# -----------------------------

class ResumeExtractedData(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    college: str | None = None
    degree: str | None = None
    branch: str | None = None
    cgpa: str | None = None
    graduation_year: str | None = None
    skills: str | None = None
    linkedin: str | None = None
    github: str | None = None
    portfolio: str | None = None
    about: str | None = None
    experience: list[str] | None = None
    projects: list[str] | None = None
    certifications: list[str] | None = None


class ProfileFieldComparison(BaseModel):
    field: str
    label: str
    category: str
    current_value: str | None = None
    extracted_value: str | None = None
    status: str  # "fill_suggested" | "overwrite_conflict" | "matches" | "no_data"
    should_update_by_default: bool


class ResumeParseResponse(BaseModel):
    message: str
    file: str | None = None
    extracted_data: dict
    comparison: list[ProfileFieldComparison]


class ApplyParsedDataRequest(BaseModel):
    fields_to_update: dict[str, str | None]


# -----------------------------
# Recruiter Extended Schemas
# -----------------------------

class RecruiterProfileUpdate(BaseModel):
    company_name: str | None = None
    recruiter_name: str | None = None
    designation: str | None = None


class RecruiterResponse(BaseModel):
    id: int
    company_name: str
    recruiter_name: str
    designation: str
    email: str
    status: str

    class Config:
        from_attributes = True


# -----------------------------
# Job & Application Schemas
# -----------------------------

class JobCreate(BaseModel):
    job_title: str
    company_name: str | None = None
    description: str
    required_skills: str
    qualification: str | None = None
    experience: str | None = None
    location: str
    salary: str | None = None
    employment_type: str = "Full-time"
    application_deadline: str | None = None


class JobUpdate(BaseModel):
    job_title: str | None = None
    description: str | None = None
    required_skills: str | None = None
    qualification: str | None = None
    experience: str | None = None
    location: str | None = None
    salary: str | None = None
    employment_type: str | None = None
    application_deadline: str | None = None
    status: str | None = None


class JobResponse(BaseModel):
    id: int
    recruiter_id: int
    company_name: str
    job_title: str
    description: str
    required_skills: str
    qualification: str | None = None
    experience: str | None = None
    location: str
    salary: str | None = None
    employment_type: str
    application_deadline: str | None = None
    status: str

    class Config:
        from_attributes = True


class JobApplicationResponse(BaseModel):
    id: int
    student_id: int
    job_id: int
    application_status: str
    job_title: str | None = None
    company_name: str | None = None
    location: str | None = None
    salary: str | None = None
    applied_at: str | None = None

    class Config:
        from_attributes = True


class JobApplicationStatusUpdate(BaseModel):
    status: str  # "Applied" | "Under Review" | "Shortlisted" | "Interview" | "Selected" | "Rejected"


# -----------------------------
# ATS & AI Schemas
# -----------------------------

class ATSBreakdown(BaseModel):
    skills_score: int
    education_score: int
    experience_score: int
    keywords_score: int
    structure_score: int


class ATSAnalysisResponse(BaseModel):
    overall_score: int
    breakdown: ATSBreakdown
    strengths: list[str]
    missing_keywords: list[str]
    suggestions: list[str]
    quality_indicators: dict[str, str]


class JobMatchResponse(BaseModel):
    job_id: int
    job_title: str
    company_name: str
    location: str
    salary: str | None = None
    employment_type: str
    required_skills: str
    match_score: int
    matched_skills: list[str]
    missing_skills: list[str]
    explanation: str


# -----------------------------
# Admin Schemas
# -----------------------------

class AdminLogin(BaseModel):
    username: str
    password: str


class AdminStatsResponse(BaseModel):
    total_students: int
    total_recruiters: int
    total_companies: int
    total_jobs: int
    total_applications: int
    pending_recruiters: int


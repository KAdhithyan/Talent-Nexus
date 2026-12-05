from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, SessionLocal
from app.models import Base, Recruiter, Job, Admin
from app.auth import hash_password

from app.routes.student import router as student_router
from app.routes.resume import router as resume_router
from app.routes.job import router as job_router
from app.routes.recruiter import router as recruiter_router
from app.routes.admin import router as admin_router

app = FastAPI(
    title="TalentNexus API",
    description="Modern AI-Powered Recruitment & Talent Intelligence Platform"
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed realistic demo data if database is fresh
def seed_demo_data():
    db = SessionLocal()
    try:
        # Seed Admin
        admin = db.query(Admin).filter(Admin.username == "admin").first()
        if not admin:
            db.add(Admin(username="admin", password="admin123"))

        # Seed Recruiter if none exist
        if db.query(Recruiter).count() == 0:
            recruiter1 = Recruiter(
                company_name="Nexus Technologies",
                recruiter_name="Sarah Connor",
                designation="Lead Talent Partner",
                email="recruiter@talentnexus.com",
                password=hash_password("recruiter123"),
                status="Approved"
            )
            recruiter2 = Recruiter(
                company_name="CloudScale AI",
                recruiter_name="David Miller",
                designation="Engineering Recruitment Lead",
                email="david@cloudscale.ai",
                password=hash_password("recruiter123"),
                status="Approved"
            )
            db.add_all([recruiter1, recruiter2])
            db.commit()
            db.refresh(recruiter1)
            db.refresh(recruiter2)

            # Seed Jobs
            jobs = [
                Job(
                    recruiter_id=recruiter1.id,
                    company_name=recruiter1.company_name,
                    job_title="Full Stack Software Engineer",
                    description="Join our agile team building enterprise recruitment software. You will develop modern web features across frontend and backend services.",
                    required_skills="Python, FastAPI, React, PostgreSQL, Docker, Git",
                    qualification="B.Tech / B.E in CS / IT",
                    experience="0 - 2 Years",
                    location="Bangalore (Hybrid)",
                    salary="₹10,00,000 - ₹16,00,000 PA",
                    employment_type="Full-time",
                    application_deadline="2026-12-31",
                    status="Active"
                ),
                Job(
                    recruiter_id=recruiter1.id,
                    company_name=recruiter1.company_name,
                    job_title="Frontend React Developer",
                    description="We are seeking an engineer to build highly responsive, aesthetic user interfaces using React, JavaScript, and Tailwind CSS.",
                    required_skills="React, JavaScript, HTML5, CSS3, Tailwind CSS, TypeScript",
                    qualification="B.Tech / BCA / MCA",
                    experience="Freshers / 0 - 1 Year",
                    location="Chennai / Remote",
                    salary="₹7,00,000 - ₹11,00,000 PA",
                    employment_type="Full-time",
                    application_deadline="2026-11-30",
                    status="Active"
                ),
                Job(
                    recruiter_id=recruiter2.id,
                    company_name=recruiter2.company_name,
                    job_title="AI / ML Engineer",
                    description="Build and integrate intelligent recommendation models, LLMs, and natural language processing pipelines.",
                    required_skills="Python, PyTorch, TensorFlow, NLP, Machine Learning, FastAPI",
                    qualification="B.Tech / M.Tech in AI / CS",
                    experience="1 - 3 Years",
                    location="Hyderabad (On-site)",
                    salary="₹14,00,000 - ₹22,00,000 PA",
                    employment_type="Full-time",
                    application_deadline="2026-12-15",
                    status="Active"
                ),
                Job(
                    recruiter_id=recruiter2.id,
                    company_name=recruiter2.company_name,
                    job_title="Cloud & DevOps Intern",
                    description="Assist our cloud platform team in containerizing services, managing CI/CD pipelines, and maintaining AWS infrastructure.",
                    required_skills="Docker, Linux, AWS, Git, CI/CD, Python",
                    qualification="Undergraduate Student",
                    experience="Internship",
                    location="Remote",
                    salary="₹35,000 / month",
                    employment_type="Internship",
                    application_deadline="2026-12-20",
                    status="Active"
                )
            ]
            db.add_all(jobs)
            db.commit()
    except Exception as e:
        print(f"Data seed info: {e}")
    finally:
        db.close()

seed_demo_data()

# Allow React frontend to access FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(student_router)
app.include_router(resume_router)
app.include_router(job_router)
app.include_router(recruiter_router)
app.include_router(admin_router)


@app.get("/")
def home():
    return {
        "message": "TalentNexus API Running",
        "status": "online",
        "modules": ["Student", "Resume", "ATS AI", "Jobs", "Recruiter", "Admin"]
    }

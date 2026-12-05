from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)

    first_name = Column(String, nullable=False)

    last_name = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False, index=True)

    password = Column(String, nullable=False)

    phone = Column(String, nullable=True)

    college = Column(String, nullable=True)

    degree = Column(String, nullable=True)

    branch = Column(String, nullable=True)

    cgpa = Column(String, nullable=True)

    graduation_year = Column(String, nullable=True)

    skills = Column(Text, nullable=True)

    linkedin = Column(String, nullable=True)

    github = Column(String, nullable=True)

    portfolio = Column(String, nullable=True)

    about = Column(Text, nullable=True)

    profile_image = Column(String, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


    resume_file = Column(String, nullable=True)

    resume_uploaded_at = Column(
        DateTime(timezone=True),
        nullable=True
    )


class Recruiter(Base):
    __tablename__ = "recruiters"

    id = Column(Integer, primary_key=True, index=True)

    company_name = Column(String, nullable=False)

    recruiter_name = Column(String, nullable=False)

    designation = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False)

    password = Column(String, nullable=False)

    status = Column(String, default="Pending")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String, unique=True)

    password = Column(String)


class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    resume_file = Column(String, nullable=True)
    ats_score = Column(Integer, nullable=True)
    extracted_data = Column(Text, nullable=True)
    missing_keywords = Column(Text, nullable=True)
    suggestions = Column(Text, nullable=True)
    analyzed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("recruiters.id"), nullable=False, index=True)
    company_name = Column(String, nullable=False)
    job_title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(Text, nullable=False)
    qualification = Column(String, nullable=True)
    experience = Column(String, nullable=True)
    location = Column(String, nullable=False)
    salary = Column(String, nullable=True)
    employment_type = Column(String, default="Full-time")
    application_deadline = Column(String, nullable=True)
    status = Column(String, default="Active")
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class JobApplication(Base):
    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    application_status = Column(String, default="Applied")
    applied_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

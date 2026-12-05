import re
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models import Job, JobApplication, Student, Recruiter
from app.schemas import JobCreate, JobUpdate
from app.ai.ats import match_resume_against_job
from app.parsers.resume_parser import extract_resume_text
from app.services.resume_service import UPLOAD_FOLDER
import os


def calculate_job_match(student: Student, job: Job) -> dict:
    """Computes AI match percentage and skill gap between student and job."""
    student_skills_str = student.skills or ""
    resume_text = ""

    if student.resume_file:
        file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
        if os.path.exists(file_path):
            try:
                resume_text = extract_resume_text(file_path)
            except Exception:
                pass

    combined_text = f"{student_skills_str} {student.degree or ''} {student.branch or ''} {student.about or ''} {resume_text}"
    return match_resume_against_job(combined_text, job.description, job.required_skills)


def create_job(db: Session, recruiter_id: int, job_data: JobCreate):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter not found")

    company_name = job_data.company_name or recruiter.company_name

    new_job = Job(
        recruiter_id=recruiter_id,
        company_name=company_name,
        job_title=job_data.job_title,
        description=job_data.description,
        required_skills=job_data.required_skills,
        qualification=job_data.qualification,
        experience=job_data.experience,
        location=job_data.location,
        salary=job_data.salary,
        employment_type=job_data.employment_type,
        application_deadline=job_data.application_deadline,
        status="Active"
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job


def get_all_jobs(
    db: Session,
    title: str = None,
    company: str = None,
    location: str = None,
    skills: str = None,
    employment_type: str = None,
    student_id: int = None
):
    query = db.query(Job).filter(Job.status == "Active")

    if title:
        query = query.filter(Job.job_title.ilike(f"%{title}%"))
    if company:
        query = query.filter(Job.company_name.ilike(f"%{company}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    if skills:
        query = query.filter(Job.required_skills.ilike(f"%{skills}%"))
    if employment_type and employment_type.lower() != "all":
        query = query.filter(Job.employment_type.ilike(f"%{employment_type}%"))

    jobs = query.order_by(Job.created_at.desc()).all()

    student = None
    applied_job_ids = set()
    if student_id:
        student = db.query(Student).filter(Student.id == student_id).first()
        applications = db.query(JobApplication).filter(JobApplication.student_id == student_id).all()
        applied_job_ids = {app.job_id for app in applications}

    result = []
    for job in jobs:
        item = {
            "id": job.id,
            "recruiter_id": job.recruiter_id,
            "company_name": job.company_name,
            "job_title": job.job_title,
            "description": job.description,
            "required_skills": job.required_skills,
            "qualification": job.qualification,
            "experience": job.experience,
            "location": job.location,
            "salary": job.salary,
            "employment_type": job.employment_type,
            "application_deadline": job.application_deadline,
            "status": job.status,
            "created_at": job.created_at,
            "has_applied": job.id in applied_job_ids
        }

        if student:
            match_data = calculate_job_match(student, job)
            item["match_score"] = match_data["match_score"]
            item["matched_skills"] = match_data["matched_skills"]
            item["missing_skills"] = match_data["missing_skills"]
        else:
            item["match_score"] = None
            item["matched_skills"] = []
            item["missing_skills"] = []

        result.append(item)

    return result


def get_job_by_id(db: Session, job_id: int, student_id: int = None):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    has_applied = False
    match_data = None

    if student_id:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            existing = db.query(JobApplication).filter(
                JobApplication.student_id == student_id,
                JobApplication.job_id == job_id
            ).first()
            has_applied = existing is not None
            match_data = calculate_job_match(student, job)

    return {
        "job": job,
        "has_applied": has_applied,
        "match_data": match_data
    }


def apply_for_job(db: Session, student_id: int, job_id: int):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job or job.status != "Active":
        raise HTTPException(status_code=404, detail="Job not available for applications")

    # Prevent duplicate applications
    existing_app = db.query(JobApplication).filter(
        JobApplication.student_id == student_id,
        JobApplication.job_id == job_id
    ).first()

    if existing_app:
        raise HTTPException(status_code=400, detail="You have already applied for this job.")

    new_app = JobApplication(
        student_id=student_id,
        job_id=job_id,
        application_status="Applied",
        applied_at=datetime.utcnow()
    )

    db.add(new_app)
    db.commit()
    db.refresh(new_app)

    return {
        "message": f"Successfully applied for {job.job_title} at {job.company_name}!",
        "application_id": new_app.id,
        "status": new_app.application_status
    }


def get_student_applications(db: Session, student_id: int):
    applications = (
        db.query(JobApplication, Job)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(JobApplication.student_id == student_id)
        .order_by(JobApplication.applied_at.desc())
        .all()
    )

    result = []
    for app, job in applications:
        result.append({
            "id": app.id,
            "job_id": job.id,
            "job_title": job.job_title,
            "company_name": job.company_name,
            "location": job.location,
            "salary": job.salary,
            "employment_type": job.employment_type,
            "application_status": app.application_status,
            "applied_at": app.applied_at.strftime("%b %d, %Y") if app.applied_at else "Recently"
        })

    return result


def withdraw_student_application(db: Session, student_id: int, application_id: int):
    app = db.query(JobApplication).filter(
        JobApplication.id == application_id,
        JobApplication.student_id == student_id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application not found or unauthorized")

    db.delete(app)
    db.commit()
    return {"message": "Job application withdrawn successfully"}


def get_recommended_jobs(db: Session, student_id: int, limit: int = 6):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        return []

    jobs = db.query(Job).filter(Job.status == "Active").all()
    ranked = []

    for job in jobs:
        match_data = calculate_job_match(student, job)
        ranked.append({
            "id": job.id,
            "job_title": job.job_title,
            "company_name": job.company_name,
            "location": job.location,
            "salary": job.salary,
            "employment_type": job.employment_type,
            "required_skills": job.required_skills,
            "match_score": match_data["match_score"],
            "matched_skills": match_data["matched_skills"],
            "missing_skills": match_data["missing_skills"]
        })

    # Sort descending by match score
    ranked.sort(key=lambda x: x["match_score"], reverse=True)
    return ranked[:limit]

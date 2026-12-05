from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException

from app.models import Recruiter, Job, JobApplication, Student, ResumeAnalysis
from app.schemas import RecruiterRegister, RecruiterLogin, JobCreate, JobUpdate, RecruiterProfileUpdate
from app.auth import hash_password, verify_password, create_access_token


def register_recruiter(db: Session, data: RecruiterRegister):
    existing = db.query(Recruiter).filter(Recruiter.email == data.email).first()
    if existing:
        return None

    new_recruiter = Recruiter(
        company_name=data.company_name,
        recruiter_name=data.recruiter_name,
        designation=data.designation,
        email=data.email,
        password=hash_password(data.password),
        status="Approved"  # Pre-approved for instant onboarding
    )

    db.add(new_recruiter)
    db.commit()
    db.refresh(new_recruiter)
    return new_recruiter


def login_recruiter(db: Session, data: RecruiterLogin):
    recruiter = db.query(Recruiter).filter(Recruiter.email == data.email).first()
    if not recruiter:
        return None

    if not verify_password(data.password, recruiter.password):
        return None

    token = create_access_token({
        "recruiter_id": recruiter.id,
        "email": recruiter.email,
        "role": "recruiter"
    })

    return {
        "recruiter": recruiter,
        "token": token
    }


def get_recruiter_profile(db: Session, recruiter_id: int):
    return db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()


def update_recruiter_profile(db: Session, recruiter_id: int, data: RecruiterProfileUpdate):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter not found")

    if data.company_name is not None:
        recruiter.company_name = data.company_name
    if data.recruiter_name is not None:
        recruiter.recruiter_name = data.recruiter_name
    if data.designation is not None:
        recruiter.designation = data.designation

    db.commit()
    db.refresh(recruiter)
    return recruiter


def get_recruiter_jobs(db: Session, recruiter_id: int):
    return db.query(Job).filter(Job.recruiter_id == recruiter_id).order_by(Job.created_at.desc()).all()


def update_recruiter_job(db: Session, recruiter_id: int, job_id: int, data: JobUpdate):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == recruiter_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or unauthorized")

    for field, val in data.model_dump(exclude_unset=True).items():
        if val is not None:
            setattr(job, field, val)

    db.commit()
    db.refresh(job)
    return job


def delete_recruiter_job(db: Session, recruiter_id: int, job_id: int):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == recruiter_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or unauthorized")

    # Remove associated applications
    db.query(JobApplication).filter(JobApplication.job_id == job_id).delete()
    db.delete(job)
    db.commit()
    return {"message": "Job deleted successfully"}


def get_job_applicants(db: Session, recruiter_id: int, job_id: int):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == recruiter_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or unauthorized")

    applications = (
        db.query(JobApplication, Student)
        .join(Student, JobApplication.student_id == Student.id)
        .filter(JobApplication.job_id == job_id)
        .order_by(JobApplication.applied_at.desc())
        .all()
    )

    result = []
    for app, student in applications:
        # Get ATS score if available
        analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.student_id == student.id).first()
        ats_score = analysis.ats_score if analysis else None

        result.append({
            "application_id": app.id,
            "job_id": job.id,
            "job_title": job.job_title,
            "student_id": student.id,
            "candidate_name": f"{student.first_name} {student.last_name}",
            "email": student.email,
            "phone": student.phone,
            "college": student.college,
            "degree": student.degree,
            "branch": student.branch,
            "cgpa": student.cgpa,
            "skills": student.skills,
            "resume_file": student.resume_file,
            "ats_score": ats_score,
            "application_status": app.application_status,
            "applied_at": app.applied_at.strftime("%b %d, %Y") if app.applied_at else "Recently"
        })

    return result


def update_applicant_status(db: Session, recruiter_id: int, application_id: int, new_status: str):
    app = db.query(JobApplication).filter(JobApplication.id == application_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = db.query(Job).filter(Job.id == app.job_id, Job.recruiter_id == recruiter_id).first()
    if not job:
        raise HTTPException(status_code=403, detail="Unauthorized: You do not own this job listing")

    valid_statuses = {"Applied", "Under Review", "Shortlisted", "Interview", "Selected", "Rejected"}
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status '{new_status}'")

    app.application_status = new_status
    app.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(app)

    return {
        "message": f"Application status updated to '{new_status}'",
        "application_id": app.id,
        "status": app.application_status
    }


def search_candidate_talent(
    db: Session,
    skills: str = None,
    degree: str = None,
    branch: str = None,
    college: str = None,
    query: str = None
):
    q = db.query(Student)

    if query:
        search_filter = or_(
            Student.first_name.ilike(f"%{query}%"),
            Student.last_name.ilike(f"%{query}%"),
            Student.skills.ilike(f"%{query}%"),
            Student.college.ilike(f"%{query}%")
        )
        q = q.filter(search_filter)

    if skills:
        q = q.filter(Student.skills.ilike(f"%{skills}%"))
    if degree and degree.lower() != "all":
        q = q.filter(Student.degree.ilike(f"%{degree}%"))
    if branch:
        q = q.filter(Student.branch.ilike(f"%{branch}%"))
    if college:
        q = q.filter(Student.college.ilike(f"%{college}%"))

    students = q.all()

    candidates = []
    for s in students:
        analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.student_id == s.id).first()
        ats = analysis.ats_score if analysis else None

        candidates.append({
            "id": s.id,
            "name": f"{s.first_name} {s.last_name}",
            "email": s.email,
            "phone": s.phone,
            "college": s.college or "University not specified",
            "degree": s.degree or "Degree not specified",
            "branch": s.branch or "Branch not specified",
            "cgpa": s.cgpa or "N/A",
            "graduation_year": s.graduation_year or "N/A",
            "skills": s.skills or "No skills listed",
            "about": s.about or "",
            "linkedin": s.linkedin,
            "github": s.github,
            "portfolio": s.portfolio,
            "resume_file": s.resume_file,
            "has_resume": bool(s.resume_file),
            "ats_score": ats
        })

    return candidates


def get_recruiter_dashboard_stats(db: Session, recruiter_id: int):
    jobs = db.query(Job).filter(Job.recruiter_id == recruiter_id).all()
    job_ids = [j.id for j in jobs]

    total_jobs = len(jobs)
    total_applicants = 0
    shortlisted = 0
    pending_reviews = 0

    if job_ids:
        applications = db.query(JobApplication).filter(JobApplication.job_id.in_(job_ids)).all()
        total_applicants = len(applications)
        shortlisted = sum(1 for a in applications if a.application_status in ("Shortlisted", "Interview", "Selected"))
        pending_reviews = sum(1 for a in applications if a.application_status in ("Applied", "Under Review"))

    return {
        "active_jobs": total_jobs,
        "total_applicants": total_applicants,
        "shortlisted": shortlisted,
        "pending_reviews": pending_reviews
    }

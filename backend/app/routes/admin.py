from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Admin, Student, Recruiter, Job, JobApplication, ResumeAnalysis
from app.schemas import AdminLogin, AdminStatsResponse

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.post("/login")
def admin_login_api(data: AdminLogin, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.username == data.username).first()
    if not admin:
        # Allow default admin setup if database is fresh
        if data.username == "admin" and data.password == "admin123":
            return {
                "message": "Admin Login Successful",
                "admin": {"username": "admin", "role": "admin"}
            }
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    if admin.password != data.password:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    return {
        "message": "Admin Login Successful",
        "admin": {"id": admin.id, "username": admin.username, "role": "admin"}
    }


@router.get("/stats", response_model=AdminStatsResponse)
def get_admin_stats(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    total_recruiters = db.query(Recruiter).count()
    distinct_companies = db.query(Recruiter.company_name).distinct().count()
    total_jobs = db.query(Job).count()
    total_applications = db.query(JobApplication).count()
    pending_recruiters = db.query(Recruiter).filter(Recruiter.status == "Pending").count()

    return {
        "total_students": total_students,
        "total_recruiters": total_recruiters,
        "total_companies": distinct_companies,
        "total_jobs": total_jobs,
        "total_applications": total_applications,
        "pending_recruiters": pending_recruiters
    }


@router.get("/recruiters")
def list_recruiters(db: Session = Depends(get_db)):
    recruiters = db.query(Recruiter).order_by(Recruiter.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "company_name": r.company_name,
            "recruiter_name": r.recruiter_name,
            "designation": r.designation,
            "email": r.email,
            "status": r.status,
            "created_at": r.created_at
        }
        for r in recruiters
    ]


@router.put("/recruiters/{recruiter_id}/status")
def update_recruiter_status(recruiter_id: int, status: str, db: Session = Depends(get_db)):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter not found")

    recruiter.status = status
    db.commit()
    db.refresh(recruiter)
    return {
        "message": f"Recruiter status updated to {status}",
        "recruiter": {
            "id": recruiter.id,
            "company_name": recruiter.company_name,
            "recruiter_name": recruiter.recruiter_name,
            "designation": recruiter.designation,
            "email": recruiter.email,
            "status": recruiter.status
        }
    }


@router.get("/students")
def list_students(db: Session = Depends(get_db)):
    students = db.query(Student).order_by(Student.created_at.desc()).all()
    return [
        {
            "id": s.id,
            "first_name": s.first_name,
            "last_name": s.last_name,
            "email": s.email,
            "college": s.college,
            "degree": s.degree,
            "branch": s.branch,
            "cgpa": s.cgpa,
            "graduation_year": s.graduation_year,
            "resume_file": s.resume_file,
            "created_at": s.created_at
        }
        for s in students
    ]


@router.delete("/students/{student_id}")
def delete_student_admin(student_id: int, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    db.query(JobApplication).filter(JobApplication.student_id == student_id).delete()
    db.query(ResumeAnalysis).filter(ResumeAnalysis.student_id == student_id).delete()
    db.delete(student)
    db.commit()
    return {"message": "Student account removed by admin"}


@router.get("/jobs")
def list_jobs_admin(db: Session = Depends(get_db)):
    return db.query(Job).order_by(Job.created_at.desc()).all()


@router.delete("/jobs/{job_id}")
def delete_job_admin(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    db.query(JobApplication).filter(JobApplication.job_id == job_id).delete()
    db.delete(job)
    db.commit()
    return {"message": "Job removed by admin moderation"}

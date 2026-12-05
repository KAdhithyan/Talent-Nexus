from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_student
from app.models import Student
from app.services.job_service import (
    get_all_jobs,
    get_job_by_id,
    apply_for_job,
    get_student_applications,
    withdraw_student_application,
    get_recommended_jobs
)

router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"]
)


@router.get("")
def list_jobs_api(
    title: str = Query(None),
    company: str = Query(None),
    location: str = Query(None),
    skills: str = Query(None),
    employment_type: str = Query(None),
    student_id: int = Query(None),
    db: Session = Depends(get_db)
):
    return get_all_jobs(
        db,
        title=title,
        company=company,
        location=location,
        skills=skills,
        employment_type=employment_type,
        student_id=student_id
    )


@router.get("/recommended/{student_id}")
def recommended_jobs_api(
    student_id: int,
    limit: int = Query(6),
    db: Session = Depends(get_db)
):
    return get_recommended_jobs(db, student_id, limit)


@router.get("/my-applications/{student_id}")
def my_applications_api(
    student_id: int,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    if current_student and current_student.id != student_id:
        raise HTTPException(status_code=403, detail="Unauthorized")

    return get_student_applications(db, student_id)


@router.post("/apply/{job_id}")
def apply_job_api(
    job_id: int,
    student_id: int = Query(...),
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    if current_student and current_student.id != student_id:
        raise HTTPException(status_code=403, detail="Unauthorized")

    return apply_for_job(db, student_id, job_id)


@router.delete("/application/{application_id}")
def withdraw_application_api(
    application_id: int,
    student_id: int = Query(...),
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    if current_student and current_student.id != student_id:
        raise HTTPException(status_code=403, detail="Unauthorized")

    return withdraw_student_application(db, student_id, application_id)


@router.get("/{job_id}")
def job_detail_api(
    job_id: int,
    student_id: int = Query(None),
    db: Session = Depends(get_db)
):
    return get_job_by_id(db, job_id, student_id)

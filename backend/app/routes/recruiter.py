from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    RecruiterRegister,
    RecruiterLogin,
    RecruiterProfileUpdate,
    JobCreate,
    JobUpdate,
    JobApplicationStatusUpdate
)
from app.services.recruiter_service import (
    register_recruiter,
    login_recruiter,
    get_recruiter_profile,
    update_recruiter_profile,
    get_recruiter_jobs,
    update_recruiter_job,
    delete_recruiter_job,
    get_job_applicants,
    update_applicant_status,
    search_candidate_talent,
    get_recruiter_dashboard_stats
)
from app.services.job_service import create_job

router = APIRouter(
    prefix="/recruiter",
    tags=["Recruiter"]
)


@router.post("/register")
def register_recruiter_api(data: RecruiterRegister, db: Session = Depends(get_db)):
    result = register_recruiter(db, data)
    if not result:
        raise HTTPException(status_code=400, detail="Email already registered")

    return {
        "message": "Recruiter Registered Successfully",
        "recruiter": {
            "id": result.id,
            "company_name": result.company_name,
            "recruiter_name": result.recruiter_name,
            "email": result.email,
            "status": result.status
        }
    }


@router.post("/login")
def login_recruiter_api(data: RecruiterLogin, db: Session = Depends(get_db)):
    result = login_recruiter(db, data)
    if not result:
        raise HTTPException(status_code=401, detail="Invalid Email or Password")

    return {
        "message": "Login Successful",
        "access_token": result["token"],
        "token_type": "bearer",
        "recruiter": {
            "id": result["recruiter"].id,
            "company_name": result["recruiter"].company_name,
            "recruiter_name": result["recruiter"].recruiter_name,
            "designation": result["recruiter"].designation,
            "email": result["recruiter"].email,
            "status": result["recruiter"].status
        }
    }


@router.get("/profile/{recruiter_id}")
def get_profile_api(recruiter_id: int, db: Session = Depends(get_db)):
    recruiter = get_recruiter_profile(db, recruiter_id)
    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter not found")
    return recruiter


@router.put("/profile/{recruiter_id}")
def update_profile_api(recruiter_id: int, data: RecruiterProfileUpdate, db: Session = Depends(get_db)):
    return update_recruiter_profile(db, recruiter_id, data)


@router.get("/jobs/{recruiter_id}")
def get_jobs_api(recruiter_id: int, db: Session = Depends(get_db)):
    return get_recruiter_jobs(db, recruiter_id)


@router.post("/jobs/{recruiter_id}")
def create_job_api(recruiter_id: int, data: JobCreate, db: Session = Depends(get_db)):
    return create_job(db, recruiter_id, data)


@router.put("/jobs/{recruiter_id}/{job_id}")
def update_job_api(recruiter_id: int, job_id: int, data: JobUpdate, db: Session = Depends(get_db)):
    return update_recruiter_job(db, recruiter_id, job_id, data)


@router.delete("/jobs/{recruiter_id}/{job_id}")
def delete_job_api(recruiter_id: int, job_id: int, db: Session = Depends(get_db)):
    return delete_recruiter_job(db, recruiter_id, job_id)


@router.get("/job/{job_id}/applicants")
def get_applicants_api(
    job_id: int,
    recruiter_id: int = Query(...),
    db: Session = Depends(get_db)
):
    return get_job_applicants(db, recruiter_id, job_id)


@router.put("/application/{application_id}/status")
def update_status_api(
    application_id: int,
    data: JobApplicationStatusUpdate,
    recruiter_id: int = Query(...),
    db: Session = Depends(get_db)
):
    return update_applicant_status(db, recruiter_id, application_id, data.status)


@router.get("/candidates/search")
def search_candidates_api(
    skills: str = Query(None),
    degree: str = Query(None),
    branch: str = Query(None),
    college: str = Query(None),
    query: str = Query(None),
    db: Session = Depends(get_db)
):
    return search_candidate_talent(db, skills=skills, degree=degree, branch=branch, college=college, query=query)


@router.get("/stats/{recruiter_id}")
def get_stats_api(recruiter_id: int, db: Session = Depends(get_db)):
    return get_recruiter_dashboard_stats(db, recruiter_id)

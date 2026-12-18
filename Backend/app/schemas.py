from pydantic import BaseModel, EmailStr, Field


class HrRegister(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=1)


class HrLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class ApplicantOut(BaseModel):
    id: str
    name: str
    email: str
    trade: str
    experience: str = ""
    geo: str = "Not required"
    progress: int = 0
    trade_match: int = 0
    face_match: int = 0
    aadhaar_status: str = "Pending"
    pan_status: str = "Pending"
    updated_label: str = ""
    hash: str | None = None
    pass_: str | None = Field(None, alias="pass")
    phone: str = ""
    city: str = ""
    state: str = ""
    absent: int = 0
    extra: dict = {}

    class Config:
        populate_by_name = True


class ApplicantCreate(BaseModel):
    name: str
    email: EmailStr
    trade: str
    experience: str = ""
    phone: str = ""
    geo: str = "Not required"
    country: str = "India"
    state: str = ""
    city: str = ""


class InviteResponse(BaseModel):
    applicant: ApplicantOut
    screening_url: str
    token: str


class ScreeningLogin(BaseModel):
    email: EmailStr
    password: str


class ScreeningDraft(BaseModel):
    step: str | None = None
    data: dict = Field(default_factory=dict)


class ScreeningSubmit(BaseModel):
    answers: dict = Field(default_factory=dict)
    details: dict = Field(default_factory=dict)
    face_score: int | None = None
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class UserRead(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class PaymentBase(BaseModel):
    traveler_name: str = Field(min_length=2, max_length=255)
    package_name: str = Field(min_length=2, max_length=255)
    amount: float = Field(gt=0)
    status: str = Field(default="pending", pattern="^(pending|paid|refunded|cancelled)$")
    payment_method: str = Field(min_length=2, max_length=100)
    notes: str | None = Field(default=None, max_length=1000)


class PaymentCreate(PaymentBase):
    pass


class PaymentRead(PaymentBase):
    id: int
    created_at: datetime
    owner_id: int

    model_config = {"from_attributes": True}

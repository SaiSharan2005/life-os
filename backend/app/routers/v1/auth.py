"""
Authentication Router.
"""
from fastapi import APIRouter, status
from app.schemas.user import Token, LoginRequest, RefreshRequest, UserCreate, UserResponse, ForgotPasswordRequest, ResetPasswordRequest
from app.schemas.common import SingleResponse
from app.dependencies import DbSession, CurrentUser
from app.core.exceptions import ValidationException, ForbiddenException
from app.core.security import verify_password, create_access_token, create_refresh_token, verify_refresh_token, hash_password, create_password_reset_token, verify_password_reset_token
from app.repositories.user_repo import UserRepository
from app.core.response import success_response

router = APIRouter(prefix="/auth")


@router.post("/setup", response_model=SingleResponse[Token], status_code=status.HTTP_201_CREATED)
async def setup_first_user(data: UserCreate, db: DbSession):
    """Initial setup to create the single user for the POS. Can only be run once."""
    user_repo = UserRepository(db)
    
    # Check if a user already exists
    existing_users = await user_repo.get_all(limit=1)
    if existing_users:
        raise ForbiddenException("System is already set up.")
    
    # Create the user
    user = await user_repo.create({
        "email": data.email,
        "name": data.name,
        "hashed_password": hash_password(data.password),
        "timezone": data.timezone,
        "is_setup_complete": True
    })
    
    # Generate tokens
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    
    user_response = UserResponse.model_validate(user)
    token_data = Token(access_token=access_token, refresh_token=refresh_token, user=user_response)
    
    return success_response(data=token_data, message="System setup complete")


@router.post("/login", response_model=SingleResponse[Token])
async def login(data: LoginRequest, db: DbSession):
    """Login and obtain JWT tokens."""
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(data.email)
    
    if not user or not verify_password(data.password, user.hashed_password):
        raise ValidationException("Incorrect email or password")
        
    if not user.is_active:
        raise ForbiddenException("User account is inactive")
        
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    
    user_response = UserResponse.model_validate(user)
    token_data = Token(access_token=access_token, refresh_token=refresh_token, user=user_response)
    
    return success_response(data=token_data, message="Login successful")


@router.post("/refresh", response_model=SingleResponse[Token])
async def refresh_token(data: RefreshRequest, db: DbSession):
    """Exchange a valid refresh token for a new access/refresh token pair."""
    payload = verify_refresh_token(data.refresh_token)
    if not payload or not payload.get("sub"):
        raise ForbiddenException("Invalid or expired refresh token")
        
    user_id = int(payload.get("sub"))
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    
    if not user or not user.is_active:
        raise ForbiddenException("User not found or inactive")
        
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    
    user_response = UserResponse.model_validate(user)
    token_data = Token(access_token=access_token, refresh_token=refresh_token, user=user_response)
    
    return success_response(data=token_data, message="Token refreshed successfully")


@router.get("/me", response_model=SingleResponse[UserResponse])
async def get_current_user_profile(user: CurrentUser):
    """Get the currently authenticated user's profile."""
    return success_response(data=UserResponse.model_validate(user))


@router.post("/forgot-password", response_model=SingleResponse[dict])
async def forgot_password(data: ForgotPasswordRequest, db: DbSession):
    """
    Generate a password reset token. 
    In production, you would email this token to the user as a clickable link.
    """
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(data.email)
    
    if user:
        reset_token = create_password_reset_token(user.email)
        
        # Mocking email sending for now
        print(f"\n--- PASSWORD RESET TOKEN FOR {user.email} ---\n{reset_token}\n")

    return success_response(
        data={"message": "If that email exists in our system, a reset link has been sent."}, 
        message="Password reset initiated"
    )


@router.post("/reset-password", response_model=SingleResponse[dict])
async def reset_password(data: ResetPasswordRequest, db: DbSession):
    """Verify the reset token and update the user's password."""
    email = verify_password_reset_token(data.token)
    
    if not email:
        raise ValidationException("Invalid or expired password reset token")
        
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(email)
    
    if not user:
        raise ValidationException("Invalid or expired password reset token")
        
    user.hashed_password = hash_password(data.new_password)
    
    return success_response(
        data={"message": "Your password has been successfully reset. You can now log in."}, 
        message="Password reset successful"
    )

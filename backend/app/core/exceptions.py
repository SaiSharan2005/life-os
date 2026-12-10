"""
Custom Exception Classes and Global Exception Handlers.
"""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError
import logging

logger = logging.getLogger(__name__)


class POSException(Exception):
    """Base exception for all POS application errors."""
    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class NotFoundException(POSException):
    def __init__(self, resource: str, id: int):
        super().__init__(f"{resource} with id {id} not found", status_code=404)


class ForbiddenException(POSException):
    def __init__(self, message: str = "Access forbidden"):
        super().__init__(message, status_code=403)


class ConflictException(POSException):
    def __init__(self, message: str):
        super().__init__(message, status_code=409)


class ValidationException(POSException):
    def __init__(self, message: str):
        super().__init__(message, status_code=422)


def _error_response(status_code: int, message: str, details=None) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "message": message,
            "data": None,
            "details": details,
        },
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Register all global exception handlers."""

    @app.exception_handler(POSException)
    async def pos_exception_handler(request: Request, exc: POSException):
        return _error_response(exc.status_code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        details = [
            {"field": ".".join(str(l) for l in e["loc"]), "message": e["msg"]}
            for e in exc.errors()
        ]
        return _error_response(422, "Validation error", details)

    @app.exception_handler(IntegrityError)
    async def integrity_error_handler(request: Request, exc: IntegrityError):
        logger.error(f"Database integrity error: {exc}")
        return _error_response(409, "Data conflict — a record with this data already exists")

    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        logger.error(f"Unhandled exception: {exc}", exc_info=True)
        return _error_response(500, "An internal server error occurred")

# Error Handling and Validation Implementation

This document describes the error handling and validation features implemented in the backend.

## Overview

Comprehensive error handling has been implemented across the backend to provide:
- Standardized error responses
- Detailed logging for debugging
- Graceful degradation for external service failures
- User-friendly error messages

## Components

### 1. Custom Exception Handler (`utils/exceptions.py`)

Provides standardized error responses for all API endpoints.

**Error Response Format:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {...}  // Optional field-specific errors
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR`: Input validation failed
- `AUTHENTICATION_ERROR`: Invalid credentials or token
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `CONFLICT`: Resource conflict
- `INTERNAL_ERROR`: Unexpected server error
- `NETWORK_ERROR`: External service unavailable

### 2. Logging Configuration (`utils/logging_config.py`)

Structured logging with:
- Colored console output for development
- File logging for errors (`logs/error.log`)
- API call logging (`logs/api.log`)
- Separate loggers for different components

**Loggers:**
- `api.whatsapp`: WhatsApp API calls
- `api.email`: Email sending
- `api.requests`: HTTP requests/responses
- `django.request`: Django request errors

### 3. Request/Response Middleware (`utils/middleware.py`)

**RequestLoggingMiddleware:**
- Logs all incoming requests with method, path, user, IP
- Logs response status and duration
- Redacts sensitive fields (password, token)

**ErrorHandlingMiddleware:**
- Catches unhandled exceptions
- Logs critical errors with full context

### 4. Validators (`utils/validators.py`)

Reusable validation functions:
- `validate_phone_number()`: Phone number format validation
- `validate_slug()`: Slug format validation
- `validate_positive_decimal()`: Positive number validation
- `validate_percentage()`: Percentage (0-100) validation
- `validate_image_url()`: Image URL validation
- `validate_json_structure()`: JSON structure validation

### 5. Graceful Degradation

**WhatsApp API:**
- Failures don't block order creation
- Errors are logged but don't raise exceptions
- Returns error dict instead of raising

**Email Service:**
- Contact form failures are logged
- User receives appropriate error message
- Admin is notified via logs

## Configuration

### Settings (`cafcohome_api/settings.py`)

**Middleware Order:**
```python
MIDDLEWARE = [
    # ... Django defaults ...
    'utils.middleware.RequestLoggingMiddleware',
    'utils.middleware.ErrorHandlingMiddleware',
]
```

**REST Framework:**
```python
REST_FRAMEWORK = {
    # ... other settings ...
    'EXCEPTION_HANDLER': 'utils.exceptions.custom_exception_handler',
}
```

**Logging:**
- Console handler for all logs (INFO level)
- File handler for errors (ERROR level)
- File handler for API calls (INFO level)
- Automatic logs directory creation

## Usage Examples

### Handling Validation Errors

```python
from rest_framework import status
from rest_framework.response import Response

if not serializer.is_valid():
    return Response(
        {
            'error': {
                'code': 'VALIDATION_ERROR',
                'message': 'Invalid input data',
                'details': serializer.errors
            }
        },
        status=status.HTTP_400_BAD_REQUEST
    )
```

### Logging API Calls

```python
from utils.logging_config import log_api_call

log_api_call(
    'whatsapp',
    endpoint,
    method='POST',
    success=True,
    recipient=phone_number
)
```

### Graceful External Service Handling

```python
try:
    result = send_whatsapp_message(phone, message)
    if isinstance(result, dict) and result.get('error'):
        logger.warning(f"WhatsApp failed: {result.get('error')}")
        return False
    return True
except Exception as e:
    logger.error(f"WhatsApp error: {str(e)}", exc_info=True)
    return False
```

## Testing

To test error handling:

1. **Validation Errors:**
   - Send invalid data to any endpoint
   - Check for standardized error response

2. **Authentication Errors:**
   - Send request without token
   - Send request with invalid token

3. **Network Errors:**
   - Disable WhatsApp API credentials
   - Create order and verify graceful degradation

4. **Logging:**
   - Check `logs/error.log` for errors
   - Check `logs/api.log` for API calls
   - Verify console output formatting

## Monitoring

**Log Files:**
- `logs/error.log`: All ERROR and CRITICAL level logs
- `logs/api.log`: All API-related logs (WhatsApp, Email, Requests)

**What to Monitor:**
- High error rates in error.log
- WhatsApp API failures in api.log
- Slow response times in request logs
- Authentication failures

## Best Practices

1. **Always use structured error responses** with code, message, and optional details
2. **Log errors with context** (user, order, product IDs)
3. **Don't expose sensitive data** in error messages or logs
4. **Use appropriate log levels** (DEBUG, INFO, WARNING, ERROR, CRITICAL)
5. **Handle external service failures gracefully** - don't block core functionality
6. **Provide user-friendly error messages** - avoid technical jargon
7. **Include exc_info=True** when logging exceptions for stack traces

## Future Enhancements

- Error tracking service integration (Sentry, Rollbar)
- Rate limiting for API endpoints
- Request ID tracking across services
- Automated error alerting
- Error analytics dashboard

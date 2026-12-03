import os
import logging
import smtplib
from email.message import EmailMessage
from typing import Optional

def is_configured() -> bool:
    """Return True if all required SMTP env vars are set."""
    required = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"]
    return all(os.getenv(var) for var in required)

def send_email(to: str, subject: str, body: str) -> None:
    """Send an email using configured SMTP server.

    If configuration is missing, logs a warning and does nothing.
    """
    if not is_configured():
        logging.warning("Email not sent – SMTP configuration missing.")
        return
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = os.getenv("SMTP_FROM")
    msg["To"] = to
    msg.set_content(body)
    try:
        host = os.getenv("SMTP_HOST")
        port = int(os.getenv("SMTP_PORT"))
        user = os.getenv("SMTP_USER")
        password = os.getenv("SMTP_PASS")
        with smtplib.SMTP(host, port) as server:
            server.starttls()
            server.login(user, password)
            server.send_message(msg)
        logging.info(f"Email sent to {to}")
    except Exception as e:
        logging.error(f"Failed to send email to {to}: {e}")

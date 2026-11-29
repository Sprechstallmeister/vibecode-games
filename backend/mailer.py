import os
import smtplib
from email.message import EmailMessage
import httpx


def send_otp_email(to_email: str, code: str) -> None:
    backend = os.getenv("MAIL_BACKEND", "smtp").lower()
    subject = f"Ваш код входа: {code}"
    body = (
        f"Ваш одноразовый код для входа в игры: {code}\n\n"
        f"Код действителен 10 минут. Никому его не передавайте."
    )

    if backend == "brevo":
        api_key = os.getenv("BREVO_API_KEY", "")
        mail_from = os.getenv("MAIL_FROM", "")
        if not api_key or not mail_from:
            raise RuntimeError("BREVO_API_KEY or MAIL_FROM is not set")

        resp = httpx.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={
                "api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            json={
                "sender": {"name": "VibeCoder Games", "email": mail_from},
                "to": [{"email": to_email}],
                "subject": subject,
                "textContent": body,
            },
            timeout=10.0,
        )
        if resp.status_code >= 400:
            raise RuntimeError(f"Brevo error {resp.status_code}: {resp.text}")
        return

    if backend == "resend":
        api_key = os.getenv("RESEND_API_KEY", "")
        mail_from = os.getenv("MAIL_FROM", "onboarding@resend.dev")
        if not api_key:
            raise RuntimeError("RESEND_API_KEY is not set")

        resp = httpx.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": mail_from,
                "to": [to_email],
                "subject": subject,
                "text": body,
            },
            timeout=10.0,
        )
        if resp.status_code >= 400:
            raise RuntimeError(f"Resend error {resp.status_code}: {resp.text}")
        return

    # По умолчанию — SMTP (локально Mailpit)
    host = os.getenv("SMTP_HOST", "mailpit")
    port = int(os.getenv("SMTP_PORT", "1025"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    use_tls = os.getenv("SMTP_USE_TLS", "false").lower() == "true"
    use_ssl = os.getenv("SMTP_USE_SSL", "false").lower() == "true"
    mail_from = os.getenv("MAIL_FROM", user or "noreply@vibecoder.local")

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = mail_from
    msg["To"] = to_email
    msg.set_content(body)

    if use_ssl:
        with smtplib.SMTP_SSL(host, port, timeout=10) as server:
            if user and password:
                server.login(user, password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(host, port, timeout=10) as server:
            if use_tls:
                server.starttls()
            if user and password:
                server.login(user, password)
            server.send_message(msg)
"""
Optional email notification for new contact messages, using Resend's free plan.

Turned on only when BOTH of these are set on the server:
    RESEND_API_KEY   your Resend API key (starts with re_)
    NOTIFY_EMAIL     the address that receives the alerts. With Resend's free
                     test sender this must be the email you signed up to Resend with.
Optional:
    RESEND_FROM_EMAIL  default "VYDHYA <onboarding@resend.dev>"

If anything goes wrong the message is still saved in the database, so the
admin Messages inbox never misses one.
"""
import json
import os
import urllib.request


def _one_line(text: str, limit: int = 120) -> str:
    return " ".join(str(text).split())[:limit]


def notify_owner(name, email, phone, topic, message) -> None:
    api_key = os.getenv("RESEND_API_KEY")
    to_addr = os.getenv("NOTIFY_EMAIL")
    if not api_key or not to_addr:
        return
    sender = os.getenv("RESEND_FROM_EMAIL", "VYDHYA <onboarding@resend.dev>")
    body = (
        f"New message on VYDHYA\n\n"
        f"From:   {name}\n"
        f"Email:  {email or '-'}\n"
        f"Phone:  {phone or '-'}\n"
        f"Topic:  {topic}\n\n"
        f"{message}\n"
    )
    payload = {
        "from": sender,
        "to": [to_addr],
        "subject": f"[VYDHYA] {_one_line(topic, 40)} - {_one_line(name, 40)}",
        "text": body,
    }
    if email:
        payload["reply_to"] = email
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "vydhya-backend/2.0",  # Resend rejects Python's default agent
        },
        method="POST",
    )
    try:
        urllib.request.urlopen(req, timeout=10).read()
    except Exception as exc:  # never let an email problem break the form
        print(f"[contact] email notification failed: {type(exc).__name__}", flush=True)

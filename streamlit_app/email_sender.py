import nodemailer
from typing import Dict, Any
import asyncio

_transporter = None
_ethereal_credentials = None

async def init_transporter():
    global _transporter, _ethereal_credentials
    if _transporter:
        return _transporter

    test_account = await nodemailer.create_test_account()

    _transporter = nodemailer.create_transport({
        'host': 'smtp.ethereal.email',
        'port': 587,
        'secure': False,
        'auth': {
            'user': test_account.user,
            'pass': test_account.pass
        }
    })

    _ethereal_credentials = {
        'user': test_account.user,
        'pass': test_account.pass,
        'url': 'https://ethereal.email/messages'
    }
    print(f"Ethereal account: {test_account.user}")
    return _transporter

def get_ethereal_credentials():
    return _ethereal_credentials

def build_email_template(lead: Dict[str, Any], base_url: str) -> Dict[str, str]:
    track_open_url = f"{base_url}/track_open?lead_id={lead['id']}"
    track_click_url = f"{base_url}/track_click?lead_id={lead['id']}&url=https://example.com/learn-more"

    html = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f8f9fa; border-radius: 8px; padding: 30px;">
    <h2 style="color: #2c3e50; margin-top: 0;">Hi {lead['name']},</h2>
    <p>Thank you for reaching out. We received your requirement:</p>
    <blockquote style="background: #fff; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0; font-style: italic;">
      "{lead['requirement']}"
    </blockquote>
    <p>
      <a href="{track_click_url}" style="display: inline-block; background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">
        Learn More
      </a>
    </p>
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
      Regards,<br>
      <strong>Team</strong>
    </p>
  </div>
  <img src="{track_open_url}" width="1" height="1" alt="" style="display: block;">
</body>
</html>
    """

    text = f"""
Hi {lead['name']},

Thank you for reaching out. We received your requirement:
"{lead['requirement']}"

Learn more: {track_click_url}

Regards,
Team
    """

    return {
        'subject': f"Thank you for reaching out, {lead['name']}!",
        'html': html,
        'text': text.strip()
    }

async def send_lead_email(lead: Dict[str, Any], base_url: str):
    tx = await init_transporter()
    template = build_email_template(lead, base_url)

    info = await tx.send_mail({
        'from': '"Lead Management" <leads@example.com>',
        'to': lead['email'],
        'subject': template['subject'],
        'text': template['text'],
        'html': template['html']
    })

    print(f"Email sent to {lead['email']}: {info.message_id}")
    preview_url = nodemailer.get_test_message_url(info)
    print(f"Preview URL: {preview_url}")

    return {
        'message_id': info.message_id,
        'preview_url': preview_url
    }
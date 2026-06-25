import uuid
from datetime import datetime
from storage import save_event

PIXEL_BASE64 = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
import base64
PIXEL_BYTES = base64.b64decode(PIXEL_BASE64)

def track_open(lead_id: str) -> bytes:
    save_event({
        'id': str(uuid.uuid4()),
        'lead_id': lead_id,
        'event_type': 'opened',
        'created_at': datetime.now().isoformat()
    })
    return PIXEL_BYTES

def track_click(lead_id: str) -> str:
    save_event({
        'id': str(uuid.uuid4()),
        'lead_id': lead_id,
        'event_type': 'clicked',
        'created_at': datetime.now().isoformat()
    })
    return "https://example.com/learn-more"
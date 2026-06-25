import json
import os
from datetime import datetime
from typing import List, Dict, Any
import uuid

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
LEADS_FILE = os.path.join(DATA_DIR, 'leads.json')
EVENTS_FILE = os.path.join(DATA_DIR, 'events.json')

def ensure_data_dir():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR, exist_ok=True)

def read_json(file_path: str, fallback=None):
    if fallback is None:
        fallback = []
    try:
        if os.path.exists(file_path):
            with open(file_path, 'r') as f:
                return json.load(f)
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
    return fallback

def write_json(file_path: str, data):
    ensure_data_dir()
    with open(file_path, 'w') as f:
        json.dump(data, f, indent=2)

def save_lead(lead: Dict[str, Any]):
    leads = get_leads()
    leads.append(lead)
    write_json(LEADS_FILE, leads)

def get_leads() -> List[Dict[str, Any]]:
    return read_json(LEADS_FILE)

def get_lead_by_id(lead_id: str) -> Dict[str, Any]:
    leads = get_leads()
    for lead in leads:
        if lead['id'] == lead_id:
            return lead
    return None

def save_event(event: Dict[str, Any]):
    events = get_events()
    events.append(event)
    write_json(EVENTS_FILE, events)

def get_events() -> List[Dict[str, Any]]:
    return read_json(EVENTS_FILE)

def get_events_by_lead_id(lead_id: str) -> List[Dict[str, Any]]:
    events = get_events()
    return [e for e in events if e.get('lead_id') == lead_id]

def get_stats() -> Dict[str, Any]:
    leads = get_leads()
    events = get_events()

    sent = len([e for e in events if e.get('event_type') == 'sent'])
    opened = len([e for e in events if e.get('event_type') == 'opened'])
    clicked = len([e for e in events if e.get('event_type') == 'clicked'])

    leads_with_stats = []
    for lead in leads:
        lead_events = get_events_by_lead_id(lead['id'])
        leads_with_stats.append({
            **lead,
            'sent': len([e for e in lead_events if e.get('event_type') == 'sent']),
            'opened': len([e for e in lead_events if e.get('event_type') == 'opened']),
            'clicked': len([e for e in lead_events if e.get('event_type') == 'clicked']),
        })

    return {
        'total_leads': len(leads),
        'emails_sent': sent,
        'emails_opened': opened,
        'open_rate': round((opened / sent * 100)) if sent > 0 else 0,
        'links_clicked': clicked,
        'click_rate': round((clicked / sent * 100)) if sent > 0 else 0,
        'leads': leads_with_stats
    }

def classify_lead(requirement: str) -> Dict[str, str]:
    req = (requirement or '').lower()

    if any(k in req for k in ['chatbot', 'bot', 'conversational', 'llm', 'gpt', 'ai agent']):
        return {'category': 'AI Automation', 'priority': 'High'}
    if any(k in req for k in ['website', 'web', 'landing page', 'frontend', 'react', 'vue']):
        return {'category': 'Web Development', 'priority': 'Medium'}
    if any(k in req for k in ['app', 'mobile', 'ios', 'android', 'flutter', 'react native']):
        return {'category': 'Mobile App', 'priority': 'Medium'}
    if any(k in req for k in ['automation', 'workflow', 'zapier', 'n8n', 'script']):
        return {'category': 'Automation', 'priority': 'High'}
    if any(k in req for k in ['consult', 'advice', 'strategy']):
        return {'category': 'Consulting', 'priority': 'Low'}
    if any(k in req for k in ['api', 'backend', 'database', 'server']):
        return {'category': 'Backend Development', 'priority': 'Medium'}

    return {'category': 'General Inquiry', 'priority': 'Low'}
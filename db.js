const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const EVENTS_FILE = path.join(DATA_DIR, 'events.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON(file, fallback = []) {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (e) {
    console.error(`Error reading ${file}:`, e);
  }
  return fallback;
}

function writeJSON(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function getLeads() {
  return readJSON(LEADS_FILE);
}

function getEvents() {
  return readJSON(EVENTS_FILE);
}

function saveLead(lead) {
  const leads = getLeads();
  leads.push(lead);
  writeJSON(LEADS_FILE, leads);
}

function saveEvent(event) {
  const events = getEvents();
  events.push(event);
  writeJSON(EVENTS_FILE, events);
}

function getLeadById(id) {
  const leads = getLeads();
  return leads.find(l => l.id === id);
}

function getEventsByLeadId(leadId) {
  const events = getEvents();
  return events.filter(e => e.lead_id === leadId);
}

function getStats() {
  const leads = getLeads();
  const events = getEvents();

  const sent = events.filter(e => e.event_type === 'sent').length;
  const opened = events.filter(e => e.event_type === 'opened').length;
  const clicked = events.filter(e => e.event_type === 'clicked').length;

  return {
    totalLeads: leads.length,
    emailsSent: sent,
    emailsOpened: opened,
    openRate: sent > 0 ? Math.round((opened / sent) * 100) : 0,
    linksClicked: clicked,
    clickRate: sent > 0 ? Math.round((clicked / sent) * 100) : 0,
    leads: leads.map(lead => {
      const leadEvents = getEventsByLeadId(lead.id);
      return {
        ...lead,
        sent: leadEvents.filter(e => e.event_type === 'sent').length,
        opened: leadEvents.filter(e => e.event_type === 'opened').length,
        clicked: leadEvents.filter(e => e.event_type === 'clicked').length,
      };
    })
  };
}

module.exports = {
  getLeads,
  getEvents,
  saveLead,
  saveEvent,
  getLeadById,
  getEventsByLeadId,
  getStats
};
const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const db = require('./db');
const email = require('./email');

const app = express();
const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.post('/api/leads', async (req, res) => {
  try {
    const { name, email: emailAddr, phone, company, requirement } = req.body;

    if (!name || !emailAddr || !requirement) {
      return res.status(400).json({ error: 'Name, email, and requirement are required' });
    }

    const classification = email.classifyLead(requirement);

    const lead = {
      id: uuidv4(),
      name,
      email: emailAddr,
      phone: phone || '',
      company: company || '',
      requirement,
      category: classification.category,
      priority: classification.priority,
      created_at: new Date().toISOString()
    };

    db.saveLead(lead);
    db.saveEvent({
      id: uuidv4(),
      lead_id: lead.id,
      event_type: 'sent',
      created_at: new Date().toISOString()
    });

    await email.sendLeadEmail(lead, BASE_URL);

    res.json({ success: true, lead, message: 'Lead captured and email sent!' });
  } catch (err) {
    console.error('Error submitting lead:', err);
    res.status(500).json({ error: 'Failed to submit lead' });
  }
});

app.get('/api/track/open', (req, res) => {
  const { lead_id } = req.query;

  if (lead_id) {
    db.saveEvent({
      id: uuidv4(),
      lead_id,
      event_type: 'opened',
      created_at: new Date().toISOString()
    });
  }

  const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  res.set({
    'Content-Type': 'image/gif',
    'Content-Length': pixel.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });
  res.send(pixel);
});

app.get('/api/track/click', (req, res) => {
  const { lead_id, url } = req.query;

  if (lead_id) {
    db.saveEvent({
      id: uuidv4(),
      lead_id,
      event_type: 'clicked',
      created_at: new Date().toISOString()
    });
  }

  const redirectUrl = url || 'https://example.com';
  res.redirect(302, redirectUrl);
});

app.get('/api/stats', (req, res) => {
  const stats = db.getStats();
  res.json(stats);
});

app.get('/api/leads', (req, res) => {
  const leads = db.getLeads();
  res.json(leads);
});

app.get('/api/ethereal', (req, res) => {
  res.json({ url: email.getEtherealUrl() });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📝 Lead Form: http://localhost:${PORT}/`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`\nWaiting for Ethereal account creation...\n`);
});

email.initTransporter().catch(console.error);
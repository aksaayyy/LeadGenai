const nodemailer = require('nodemailer');

let transporter = null;
let etherealUrl = null;

async function initTransporter() {
  if (transporter) return transporter;

  const testAccount = await nodemailer.createTestAccount();

  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  etherealUrl = `https://ethereal.email/messages`;
  console.log('\n=== Ethereal Test Account ===');
  console.log(`User: ${testAccount.user}`);
  console.log(`Pass: ${testAccount.pass}`);
  console.log(`View emails at: ${etherealUrl}\n`);

  return transporter;
}

function classifyLead(requirement) {
  const req = (requirement || '').toLowerCase();

  if (req.includes('chatbot') || req.includes('bot') || req.includes('conversational') || req.includes('llm') || req.includes('gpt') || req.includes('ai agent')) {
    return { category: 'AI Automation', priority: 'High' };
  }
  if (req.includes('website') || req.includes('web') || req.includes('landing page') || req.includes('frontend') || req.includes('react') || req.includes('vue')) {
    return { category: 'Web Development', priority: 'Medium' };
  }
  if (req.includes('app') || req.includes('mobile') || req.includes('ios') || req.includes('android') || req.includes('flutter') || req.includes('react native')) {
    return { category: 'Mobile App', priority: 'Medium' };
  }
  if (req.includes('automation') || req.includes('workflow') || req.includes('zapier') || req.includes('n8n') || req.includes('script')) {
    return { category: 'Automation', priority: 'High' };
  }
  if (req.includes('consult') || req.includes('advice') || req.includes('strategy')) {
    return { category: 'Consulting', priority: 'Low' };
  }
  if (req.includes('api') || req.includes('backend') || req.includes('database') || req.includes('server')) {
    return { category: 'Backend Development', priority: 'Medium' };
  }

  return { category: 'General Inquiry', priority: 'Low' };
}

function buildEmailTemplate(lead, baseUrl) {
  const trackOpenUrl = `${baseUrl}/api/track/open?lead_id=${lead.id}`;
  const trackClickUrl = `${baseUrl}/api/track/click?lead_id=${lead.id}&url=${encodeURIComponent('https://example.com/learn-more')}`;

  return {
    subject: `Thank you for reaching out, ${lead.name}!`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f8f9fa; border-radius: 8px; padding: 30px;">
    <h2 style="color: #2c3e50; margin-top: 0;">Hi ${lead.name},</h2>
    
    <p>Thank you for reaching out. We received your requirement:</p>
    
    <blockquote style="background: #fff; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0; font-style: italic;">
      "${lead.requirement}"
    </blockquote>
    
    <p>
      <a href="${trackClickUrl}" style="display: inline-block; background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">
        Learn More
      </a>
    </p>
    
    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
    
    <p style="color: #7f8c8d; font-size: 14px; margin: 0;">
      Regards,<br>
      <strong>Team</strong>
    </p>
  </div>
  
  <img src="${trackOpenUrl}" width="1" height="1" alt="" style="display: block;">
</body>
</html>
    `,
    text: `
Hi ${lead.name},

Thank you for reaching out. We received your requirement:
"${lead.requirement}"

Learn more: ${trackClickUrl}

Regards,
Team
    `
  };
}

async function sendLeadEmail(lead, baseUrl) {
  const tx = await initTransporter();
  const template = buildEmailTemplate(lead, baseUrl);

  const info = await tx.sendMail({
    from: '"Lead Management" <leads@example.com>',
    to: lead.email,
    subject: template.subject,
    text: template.text,
    html: template.html
  });

  console.log(`Email sent to ${lead.email}: ${info.messageId}`);
  console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);

  return {
    messageId: info.messageId,
    previewUrl: nodemailer.getTestMessageUrl(info)
  };
}

module.exports = {
  initTransporter,
  sendLeadEmail,
  classifyLead,
  getEtherealUrl: () => etherealUrl
};
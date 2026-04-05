require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

/** Base URL of the Virtual Net Hub API (e.g. http://localhost:5000). Expert backend should run on a different port. */
const VNH_HUB_API_URL = (process.env.VNH_HUB_API_URL || '').replace(/\/$/, '');

async function hubJson(path, options = {}) {
  if (!VNH_HUB_API_URL) {
    return { ok: false, status: 503, data: { error: 'VNH_HUB_API_URL is not set' } };
  }
  const url = `${VNH_HUB_API_URL}${path}`;
  const headers = { ...options.headers };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const r = await fetch(url, { ...options, headers });
  const text = await r.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text ? { raw: text } : null;
  }
  return { ok: r.ok, status: r.status, data };
}

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'VNH-Expert backend is running',
    online: true,
    virtualNetHubConfigured: Boolean(VNH_HUB_API_URL),
  });
});

const mockJobsPending = [
  {
    id: 1,
    title: 'Senior Software Engineer',
    company: 'Tech Corp',
    description: 'Sample pending job (mock — start Virtual Net Hub and set VNH_HUB_API_URL for live data).',
    category: 'IT Jobs',
    job_link: '',
    is_verified: false,
    created_at: new Date().toISOString(),
  },
];

app.get('/api/expert/stats', async (req, res) => {
  if (VNH_HUB_API_URL) {
    try {
      const pending = await hubJson('/api/expert/jobs/pending', { method: 'GET' });
      const list = pending.ok && Array.isArray(pending.data) ? pending.data : [];
      const pendingJobs = list.length;
      return res.json({
        pendingJobs,
        pendingServices: 0,
        urgentRequests: 0,
        completedToday: 0,
      });
    } catch (e) {
      console.error('stats hub error', e);
    }
  }
  res.json({
    pendingJobs: 5,
    pendingServices: 12,
    urgentRequests: 3,
    completedToday: 2,
  });
});

app.get('/api/expert/jobs/pending', async (req, res) => {
  if (VNH_HUB_API_URL) {
    const { ok, status, data } = await hubJson('/api/expert/jobs/pending', { method: 'GET' });
    if (ok && Array.isArray(data)) {
      return res.json(data);
    }
    console.error('hub jobs/pending failed', status, data);
    return res.status(status >= 400 ? status : 502).json(data || { error: 'Could not load jobs from Virtual Net Hub' });
  }
  res.json(mockJobsPending);
});

/**
 * Post a job as an expert and auto-verify it in Virtual Net Hub,
 * so it is immediately visible on the VNH Jobs page.
 */
app.post('/api/expert/jobs', async (req, res) => {
  if (!VNH_HUB_API_URL) {
    return res.status(503).json({
      error:
        'Virtual Net Hub API URL is not configured. Set VNH_HUB_API_URL (e.g. http://localhost:5000) and restart.',
    });
  }

  const { title, description, company, job_link, category, location, salary_range } = req.body || {};
  if (!title || !description || !company) {
    return res.status(400).json({ error: 'title, description, and company are required' });
  }

  let fullDescription = String(description).trim();
  const extras = [];
  if (location) extras.push(`Location: ${location}`);
  if (salary_range) extras.push(`Salary: ${salary_range}`);
  if (extras.length) {
    fullDescription = `${fullDescription}\n\n${extras.join('\n')}`;
  }

  const payload = {
    title: String(title).trim(),
    description: fullDescription,
    company: String(company).trim(),
    job_link: job_link ? String(job_link).trim() : '',
    category: category || 'Other',
  };

  const { ok, status, data } = await hubJson('/api/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!ok) {
    return res.status(status >= 400 ? status : 502).json(
      data || { error: 'Virtual Net Hub rejected the job post' }
    );
  }

  const createdJobId = data?.id;
  if (!createdJobId) {
    return res.status(502).json({ error: 'Virtual Net Hub job created but ID was missing' });
  }

  const verifyResult = await hubJson(`/api/expert/jobs/verify/${createdJobId}`, {
    method: 'PATCH',
  });
  if (!verifyResult.ok) {
    return res.status(verifyResult.status >= 400 ? verifyResult.status : 502).json(
      verifyResult.data || { error: 'Job was created in Virtual Net Hub but auto-publish failed' }
    );
  }

  res.status(201).json({
    ...(verifyResult.data?.job || data),
    routedTo: 'virtual_net_hub',
    message:
      'Job posted by expert and published immediately on the Virtual Net Hub Jobs page.',
  });
});

app.patch('/api/expert/jobs/verify/:id', async (req, res) => {
  if (VNH_HUB_API_URL) {
    const { ok, status, data } = await hubJson(`/api/expert/jobs/verify/${req.params.id}`, {
      method: 'PATCH',
    });
    if (ok) return res.json(data);
    return res.status(status >= 400 ? status : 502).json(data || { error: 'Verify failed' });
  }
  res.json({ message: 'Job verified (mock)' });
});

app.delete('/api/expert/jobs/verify/:id', async (req, res) => {
  if (VNH_HUB_API_URL) {
    const { ok, status, data } = await hubJson(`/api/jobs/${req.params.id}`, { method: 'DELETE' });
    if (ok) return res.json(data || { message: 'Job deleted' });
    return res.status(status >= 400 ? status : 502).json(data || { error: 'Delete failed' });
  }
  res.json({ message: 'Job rejected (mock)' });
});

app.get('/api/expert/services/pending', (req, res) => {
  res.json([
    {
      id: 1,
      service_type: 'Legal Document',
      user_name: 'Priya Sharma',
      mobile: '+91 98765 43210',
      detail: 'Need rental agreement for commercial property',
      created_at: new Date().toISOString(),
    },
  ]);
});

let collaborations = [
  {
    id: 'col-1',
    partner_name: 'Greenfield NGO',
    organization: 'Greenfield Foundation',
    request_type: 'Event partnership',
    summary: 'Joint community workshop on digital literacy — shared branding and volunteer coordination.',
    message: 'We would like to co-host a weekend workshop and list it on Virtual Net Hub.',
    status: 'pending',
    requested_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: null,
  },
  {
    id: 'col-2',
    partner_name: 'Urban Makers Co-op',
    organization: 'Urban Makers',
    request_type: 'Skills exchange',
    summary: 'Cross-promote service listings between our maker network and VNH Expert verified services.',
    message: 'Looking for a formal collaboration agreement for Q2.',
    status: 'pending',
    requested_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: null,
  },
  {
    id: 'col-3',
    partner_name: 'City Legal Aid',
    organization: 'CLA Bengaluru',
    request_type: 'Referral pathway',
    summary: 'Refer pro-bono cases through VNH — already discussed on email.',
    message: 'Approved pending your admin confirmation.',
    status: 'approved',
    requested_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
];

app.get('/api/expert/collaborations', (req, res) => {
  res.json([...collaborations]);
});

app.patch('/api/expert/collaborations/:id', (req, res) => {
  const { id } = req.params;
  const action = req.body?.action;
  if (!['approve', 'decline'].includes(action)) {
    return res.status(400).json({ error: 'action must be approve or decline' });
  }
  const idx = collaborations.findIndex((c) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Collaboration not found' });
  }
  const row = collaborations[idx];
  if (row.status !== 'pending') {
    return res.status(409).json({ error: 'Request already resolved' });
  }
  const next = {
    ...row,
    status: action === 'approve' ? 'approved' : 'declined',
    updated_at: new Date().toISOString(),
  };
  collaborations[idx] = next;
  res.json({ ok: true, collaboration: next });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`VNH Expert backend on port ${PORT}`);
  if (VNH_HUB_API_URL) {
    console.log(`Routing job posts to Virtual Net Hub at ${VNH_HUB_API_URL}`);
  } else {
    console.warn('VNH_HUB_API_URL not set — job posting to Virtual Net Hub is disabled. Pending jobs use mock data.');
  }
});

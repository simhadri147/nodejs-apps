import { API_URL } from '../utils/constants';

class ApiService {
  async fetchWithRetry(url, options = {}, retries = 0, timeoutMs = 3000) {
    let timer;
    try {
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), timeoutMs);
      const response = await fetch(`${API_URL}${url}`, { ...options, signal: controller.signal });
      clearTimeout(timer);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const text = await response.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    } catch (error) {
      if (timer) clearTimeout(timer);
      if (error?.name === 'AbortError') {
        return null;
      }
      if (retries > 0) {
        console.log(`Fetch failing. Retrying... (${retries} left)`);
        await new Promise((r) => setTimeout(r, 500));
        return this.fetchWithRetry(url, options, retries - 1);
      }
      console.error(`Fetch API Error on ${url}:`, error);
      return null;
    }
  }

  getExpertStats() {
    return this.fetchWithRetry('/stats', {}, 0, 3000);
  }

  getPendingJobs() {
    return this.fetchWithRetry('/jobs/pending', {}, 0, 3000);
  }

  /**
   * Posts a job into Virtual Net Hub (via vnh-backend → POST /api/jobs on the hub).
   */
  async postExpertJob(payload) {
    const url = `${API_URL}/jobs`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = { error: text || 'Invalid response' };
      }
      if (!response.ok) {
        return {
          ok: false,
          error: data?.error || data?.message || `Request failed (${response.status})`,
        };
      }
      return { ok: true, data };
    } catch (e) {
      console.error('postExpertJob', e);
      return { ok: false, error: e.message || 'Network error' };
    }
  }

  getPendingServices() {
    return this.fetchWithRetry('/services/pending', {}, 0, 3000);
  }

  getCollaborationRequests() {
    return this.fetchWithRetry('/collaborations', {}, 0, 3000);
  }

  async respondToCollaboration(id, action) {
    return this.fetchWithRetry(`/collaborations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
  }

  async verifyJob(jobId) {
    return this.fetchWithRetry(`/jobs/verify/${jobId}`, {
      method: 'PATCH',
    });
  }

  async rejectJob(jobId) {
    return this.fetchWithRetry(`/jobs/verify/${jobId}`, { method: 'DELETE' });
  }

  async acceptService(serviceType, serviceId) {
    return this.fetchWithRetry(`/services/${encodeURIComponent(serviceType)}/${serviceId}`, {
      method: 'PATCH',
    });
  }
}

export default new ApiService();

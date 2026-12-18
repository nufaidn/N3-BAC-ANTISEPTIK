import { test, expect } from '@playwright/test';

const TEST_PASSWORD = process.env.TEST_UPLOAD_PASSWORD;

test.describe('Hidden Video Upload - API', () => {
  test('B1: POST /api/sign-upload dengan password salah mengembalikan 401', async ({ request }) => {
    const response = await request.post('/api/sign-upload', {
      headers: { 'X-Forwarded-For': '10.0.0.1' },
      data: { password: 'wrong-password' },
    });
    
    expect(response.status()).toBe(401);
    
    const body = await response.json();
    expect(body).toHaveProperty('error');
    
    // Response should NOT contain signature, apiKey, or secret
    expect(body).not.toHaveProperty('signature');
    expect(body).not.toHaveProperty('apiKey');
    expect(body).not.toHaveProperty('api_secret');
    expect(body).not.toHaveProperty('apiSecret');
  });

  test('B2: POST /api/sign-upload dengan password benar mengembalikan 200 dan signed params', async ({ request }) => {
    const response = await request.post('/api/sign-upload', {
      headers: { 'X-Forwarded-For': '10.0.0.2' },
      data: { password: TEST_PASSWORD },
    });
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('timestamp');
    expect(body).toHaveProperty('folder', 'landing-videos');
    expect(body).toHaveProperty('signature');
    expect(body).toHaveProperty('apiKey');
    expect(body).toHaveProperty('cloudName');
    expect(body).toHaveProperty('resourceType', 'video');
    
    // Response should NOT contain API secret or UPLOAD_PASSWORD
    expect(body).not.toHaveProperty('api_secret');
    expect(body).not.toHaveProperty('apiSecret');
    expect(body).not.toHaveProperty('UPLOAD_PASSWORD');
    expect(body).not.toHaveProperty('uploadPassword');
  });

  test('B3: GET /api/videos mengembalikan 200 dan JSON valid', async ({ request }) => {
    const response = await request.get('/api/videos');
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('videos');
    expect(Array.isArray(body.videos)).toBe(true);
    
    // Check Cache-Control header
    const cacheControl = response.headers()['cache-control'];
    expect(cacheControl).toContain('no-store');
  });

  test('B4: DELETE dengan password salah mengembalikan 401', async ({ request }) => {
    const response = await request.delete('/api/videos', {
      headers: { 'X-Forwarded-For': '10.0.0.4' },
      data: { 
        password: 'wrong-password',
        publicId: 'landing-videos/test-video'
      },
    });
    
    expect(response.status()).toBe(401);
    
    const body = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('B5: DELETE dengan publicId di luar folder landing-videos mengembalikan 400', async ({ request }) => {
    const response = await request.delete('/api/videos', {
      headers: { 'X-Forwarded-For': '10.0.0.5' },
      data: { 
        password: TEST_PASSWORD,
        publicId: 'sample'
      },
    });
    
    expect(response.status()).toBe(400);
    
    const body = await response.json();
    expect(body).toHaveProperty('error');
    expect(body.error).toContain('Invalid public ID');
  });

  test('B6: DELETE dengan publicId path traversal mengembalikan 400', async ({ request }) => {
    const response = await request.delete('/api/videos', {
      headers: { 'X-Forwarded-For': '10.0.0.6' },
      data: { 
        password: TEST_PASSWORD,
        publicId: '../other-folder/test'
      },
    });
    
    expect(response.status()).toBe(400);
    
    const body = await response.json();
    expect(body).toHaveProperty('error');
    expect(body.error).toContain('Invalid public ID');
  });

  test.describe.serial('B7: Rate limiting', () => {
    test('B7.1: 5+ password salah dalam 1 menit ditolak (429)', async ({ request }) => {
      // Send 6 requests with wrong password from the same IP to test rate limiting
      // Using a unique test IP (10.0.0.99) that's different from other tests
      const responses = [];
      for (let i = 0; i < 6; i++) {
        const response = await request.post('/api/sign-upload', {
          headers: {
            'X-Forwarded-For': '10.0.0.99', // Same IP for all requests
          },
          data: { password: `wrong-${i}` },
        });
        responses.push(response.status());
      }
      
      // At least one should be 429 (rate limited)
      expect(responses).toContain(429);
      
      // First few should be 401 (before rate limit kicks in)
      const fourHundreds = responses.filter(r => r === 401);
      expect(fourHundreds.length).toBeGreaterThan(0);
    });
  });
});

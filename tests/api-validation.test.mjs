import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as contactPost } from '../src/pages/api/contact.js';
import { POST as caseStudyPost } from '../src/pages/api/case-study-request.js';

function makeJsonRequest(url, body) {
  return {
    request: new Request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    clientAddress: '127.0.0.1',
  };
}

test('Contact API: rejects invalid email with HTTP 400', async () => {
  const res = await contactPost(
    makeJsonRequest('https://nroma.co/api/contact/', {
      name: 'Test User',
      email: 'not-an-email',
      phone: '+966500000000',
      message: 'This is a valid length inquiry message.',
    })
  );
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.success, false);
});

test('Contact API: rejects short message with HTTP 400', async () => {
  const res = await contactPost(
    makeJsonRequest('https://nroma.co/api/contact/', {
      name: 'Test User',
      email: 'test@example.com',
      phone: '+966500000000',
      message: 'Hi',
    })
  );
  assert.equal(res.status, 400);
});

test('Contact API: silently accepts honeypot submission without sending email', async () => {
  const res = await contactPost(
    makeJsonRequest('https://nroma.co/api/contact/', {
      name: 'Bot',
      email: 'bot@example.com',
      phone: '+966500000000',
      message: 'Spam message content here.',
      _hp: 'https://spam.example',
    })
  );
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
});

test('Case Study Request API: rejects invalid phone and missing projectName with HTTP 400', async () => {
  const badPhone = await caseStudyPost(
    makeJsonRequest('https://nroma.co/api/case-study-request/', {
      name: 'Test User',
      phone: '123',
      projectName: 'Sample Project',
    })
  );
  assert.equal(badPhone.status, 400);

  const missingProject = await caseStudyPost(
    makeJsonRequest('https://nroma.co/api/case-study-request/', {
      name: 'Test User',
      phone: '+966500000000',
      projectName: '',
    })
  );
  assert.equal(missingProject.status, 400);
});

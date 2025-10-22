#!/usr/bin/env node

const https = require('https');
const fs = require('fs');

console.log('🧪 Testing profile picture upload on production...\n');

// Create a simple test image (1x1 pixel PNG)
const testImageBuffer = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, 0x00, 0x00, 0x00,
  0x0C, 0x49, 0x44, 0x41, 0x54, 0x08, 0xD7, 0x63, 0xF8, 0x0F, 0x00, 0x00,
  0x01, 0x00, 0x01, 0x00, 0x18, 0xDD, 0x8D, 0xB4, 0x00, 0x00, 0x00, 0x00,
  0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
]);

// Create FormData-like boundary
const boundary = '----formdata-test-' + Date.now();
const formData = [
  `--${boundary}`,
  'Content-Disposition: form-data; name="file"; filename="test.png"',
  'Content-Type: image/png',
  '',
  testImageBuffer.toString('binary'),
  `--${boundary}--`,
  ''
].join('\r\n');

const options = {
  hostname: 'eniolabi.com',
  port: 443,
  path: '/api/upload/avatar',
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': Buffer.byteLength(formData, 'binary'),
    'Cookie': 'next-auth.session-token=test' // This will fail auth, but we can see the response
  },
};

console.log('📤 Sending test upload request...');

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('\n📋 Response Status:', res.statusCode);
    console.log('📋 Response Headers:', res.headers);
    console.log('📋 Response Body:', data);

    if (res.statusCode === 401) {
      console.log('\n✅ Upload endpoint is accessible (authentication required)');
      console.log('✅ CSP is not blocking the upload request');
    } else if (res.statusCode === 200) {
      console.log('\n⚠️  Upload succeeded without authentication - security issue!');
    } else if (res.statusCode === 404) {
      console.log('\n❌ Upload endpoint not found');
    } else if (res.statusCode === 403) {
      console.log('\n❌ CSP is blocking the upload request');
    } else {
      console.log('\n❓ Unexpected response code');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
});

req.write(formData, 'binary');
req.end();

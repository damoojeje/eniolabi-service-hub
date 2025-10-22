#!/usr/bin/env node

const https = require('https');

console.log('🧪 Testing upload endpoint on production...\n');

// Test direct upload without auth
const options = {
  hostname: 'eniolabi.com',
  port: 443,
  path: '/api/upload/avatar',
  method: 'POST',
  headers: {
    'Content-Type': 'multipart/form-data'
  }
};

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
      console.log('\n❌ Authentication required - this is expected');
      console.log('✅ Upload endpoint is accessible on production');
    } else if (res.statusCode === 200) {
      console.log('\n⚠️  Upload succeeded without authentication - security issue!');
    } else if (res.statusCode === 404) {
      console.log('\n❌ Upload endpoint not found - routing issue');
    } else if (res.statusCode === 502 || res.statusCode === 503) {
      console.log('\n❌ Server error - PM2/Node.js issue');
    } else {
      console.log('\n❌ Unexpected response code');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
});

// Send empty body for now
req.end();

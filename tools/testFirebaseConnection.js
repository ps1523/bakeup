#!/usr/bin/env node
/**
 * Test Firebase Connection
 * This script helps verify if Firebase is properly configured
 */

console.log('\n🔥 Firebase Connection Test\n');
console.log('=' .repeat(50));

// Check if running in correct directory
const fs = require('fs');
const path = require('path');

const firebaseJsPath = path.join(__dirname, '..', 'src', 'firebase.js');

if (!fs.existsSync(firebaseJsPath)) {
  console.error('❌ firebase.js not found. Are you in the project root?');
  process.exit(1);
}

console.log('✅ Project structure verified\n');

console.log('📝 Firebase Configuration Check:\n');

const firebaseContent = fs.readFileSync(firebaseJsPath, 'utf8');

// Extract config values
const configs = [
  { name: 'API Key', pattern: /apiKey:\s*"([^"]+)"/ },
  { name: 'Auth Domain', pattern: /authDomain:\s*"([^"]+)"/ },
  { name: 'Database URL', pattern: /databaseURL:\s*"([^"]+)"/ },
  { name: 'Project ID', pattern: /projectId:\s*"([^"]+)"/ },
  { name: 'App ID', pattern: /appId:\s*"([^"]+)"/ }
];

let allConfigured = true;

configs.forEach(({ name, pattern }) => {
  const match = firebaseContent.match(pattern);
  if (match && match[1] && match[1] !== 'undefined') {
    console.log(`✅ ${name}: ${match[1].substring(0, 20)}...`);
  } else {
    console.log(`❌ ${name}: Not configured`);
    allConfigured = false;
  }
});

console.log('\n' + '=' .repeat(50));

if (allConfigured) {
  console.log('\n✅ Firebase configuration looks good!\n');
  console.log('Next steps:');
  console.log('1. Deploy database rules (see FIREBASE_SETUP.md)');
  console.log('2. Run: npm start');
  console.log('3. Test login/signup functionality\n');
} else {
  console.log('\n❌ Firebase configuration incomplete!\n');
  console.log('Please check your firebase.js file and ensure all values are set.\n');
}

console.log('📚 For detailed setup instructions, see: FIREBASE_SETUP.md\n');

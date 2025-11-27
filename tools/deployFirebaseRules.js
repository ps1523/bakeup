#!/usr/bin/env node
/**
 * Deploy Firebase Realtime Database Security Rules
 * Usage: node tools/deployFirebaseRules.js
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const rulesFile = path.join(__dirname, '..', 'firebase-rules.json');

console.log('🔥 Firebase Security Rules Deployment Tool');
console.log('=' .repeat(50));

// Check if rules file exists
if (!fs.existsSync(rulesFile)) {
  console.error('❌ firebase-rules.json not found at', rulesFile);
  process.exit(1);
}

console.log('✅ Found firebase-rules.json');
console.log('\nTo deploy these rules, you need to use Firebase CLI:\n');
console.log('1. Install Firebase CLI globally:');
console.log('   npm install -g firebase-tools\n');
console.log('2. Login to Firebase:');
console.log('   firebase login\n');
console.log('3. Deploy the rules:');
console.log('   firebase deploy --only database\n');
console.log('   OR manually deploy via Firebase Console:\n');
console.log('   - Go to https://console.firebase.google.com');
console.log('   - Select "connect-7e501" project');
console.log('   - Navigate to Realtime Database > Rules');
console.log('   - Copy-paste contents from firebase-rules.json');
console.log('   - Click Publish\n');

// Try to detect firebase CLI
exec('which firebase', (error) => {
  if (!error) {
    console.log('✅ Firebase CLI is installed\n');
    console.log('You can now run: firebase deploy --only database');
  } else {
    console.log('⚠️  Firebase CLI not found. Install with: npm install -g firebase-tools');
  }
});

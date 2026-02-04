
const https = require('https');

const API_URL = 'https://provinces.open-api.vn/api/?depth=1';

console.log('Testing connectivity...');

https.get(API_URL, (resp) => {
  let data = '';

  resp.on('data', (chunk) => {
    data += chunk;
  });

  resp.on('end', () => {
    console.log('HTTPS Module works. Data length:', data.length);
    try {
        const parsed = JSON.parse(data);
        console.log('First province:', parsed[0].name);
    } catch (e) {
        console.error('Parse error:', e);
    }
  });

}).on("error", (err) => {
  console.log("Error: " + err.message);
});

// Also test global fetch if available
if (typeof fetch !== 'undefined') {
    console.log('Global fetch is available.');
    fetch(API_URL)
        .then(res => res.json())
        .then(data => console.log('Fetch works. Count:', data.length))
        .catch(err => console.error('Fetch failed:', err));
} else {
    console.log('Global fetch is NOT defined.');
}

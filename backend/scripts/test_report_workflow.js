const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

const API_URL = 'http://localhost:5000/api/v1';

// Test Data
const adminCreds = { email: 'admin@watersystem.vn', password: 'Admin@123' };
const agencyCreds = { email: 'agency.hcm@gov.vn', password: 'Admin@123' };
const userCreds = { email: 'user1@gmail.com', password: 'Admin@123' };

let adminToken, agencyToken, userToken;
let reportId;

async function login(creds) {
    try {
        // Backend expects 'username' field (which can be email)
        const res = await axios.post(`${API_URL}/auth/login`, {
            username: creds.email,
            password: creds.password
        });
        return res.data.data.accessToken;
    } catch (e) {
        console.error('Login failed:', e.message);
        process.exit(1);
    }
}

async function runTest() {
    console.log('--- STARTING REPORT WORKFLOW TEST ---');

    // 1. Login
    console.log('1. Logging in...');
    adminToken = await login(adminCreds);
    agencyToken = await login(agencyCreds);
    userToken = await login(userCreds);
    console.log('   Login successful.');

    // 2. Create Report (User)
    console.log('2. Creating Report (User)...');
    try {
        const res = await axios.post(`${API_URL}/reports`, {
            latitude: 10.7769,
            longitude: 106.7009,
            description: 'Test Report Workflow',
            province: '79', // HCM
            district: 'District 1'
        }, { headers: { Authorization: `Bearer ${userToken}` } });
        reportId = res.data.data.id;
        console.log(`   Report created: ${reportId}`);
    } catch (e) {
        console.error('   Create report failed:', e.response?.data || e.message);
        process.exit(1);
    }

    // 3. Assign Report (Admin)
    console.log('3. Assigning Report (Admin)...');
    try {
        // Need agency ID. Decode token or fetch. Hardcoding agency ID from seed for simplicity
        // Agency HCM ID: 00000000-0000-0000-0003-000000000002
        const agencyId = '00000000-0000-0000-0003-000000000002'; 
        
        await axios.put(`${API_URL}/reports/${reportId}`, {
            status: 'processing',
            assignedTo: agencyId,
            processingNotes: 'Assigned to Agency HCM'
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        
        console.log('   Report assigned successfully.');
    } catch (e) {
        console.error('   Assign report failed:', e.response?.data || e.message);
    }

    // 4. Update Report WITHOUT Proof (Agency) - EXPECT FAILURE
    console.log('4. Agency updates to COMPLETED without proof (Expect Error)...');
    try {
        await axios.put(`${API_URL}/reports/${reportId}`, {
            status: 'completed',
            processingNotes: 'Done without proof'
        }, { headers: { Authorization: `Bearer ${agencyToken}` } });
        console.error('   FAILED: API should have rejected this request!');
    } catch (e) {
        if (e.response && e.response.status === 400) {
            console.log('   SUCCESS: API rejected missing proof as expected.');
        } else {
            console.error('   Unexpected error:', e.message);
        }
    }

    // 5. Update Report WITH Proof (Agency) - EXPECT SUCCESS
    console.log('5. Agency updates to COMPLETED with proof...');
    try {
        // Create a dummy image file
        const dummyPath = path.join(__dirname, 'dummy_proof.jpg');
        fs.writeFileSync(dummyPath, 'dummy content');

        const form = new FormData();
        form.append('status', 'completed');
        form.append('processingNotes', 'Done with proof');
        form.append('resolutionParams', JSON.stringify({ ph: 7.5, turbidity: 2.1 }));
        form.append('proofImage', fs.createReadStream(dummyPath));

        await axios.put(`${API_URL}/reports/${reportId}`, form, {
            headers: { 
                Authorization: `Bearer ${agencyToken}`,
                ...form.getHeaders()
            }
        });
        
        console.log('   Report completed successfully.');
        
        // Cleanup
        fs.unlinkSync(dummyPath);
    } catch (e) {
        console.error('   Update with proof failed:', e.response?.data || e.message);
    }

    console.log('--- TEST COMPLETED ---');
}

runTest();

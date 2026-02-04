const fs = require('fs');
const path = require('path');

const API_URL = 'https://provinces.open-api.vn/api/?depth=3';

const main = async () => {
    try {
        console.log('Downloading data from API using fetch...');
        const response = await fetch(API_URL, { redirect: 'follow' });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log(`Fetched ${data.length} provinces`);
        
        // Save to file
        const outputPath = path.join(__dirname, '..', 'locations_full.json');
        fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
        console.log(`Saved to ${outputPath}`);
        
        // Count totals
        let districts = 0;
        let wards = 0;
        for (const province of data) {
            if (province.districts) {
                districts += province.districts.length;
                for (const district of province.districts) {
                    if (district.wards) {
                        wards += district.wards.length;
                    }
                }
            }
        }
        console.log(`Total: ${data.length} provinces, ${districts} districts, ${wards} wards`);
    } catch (err) {
        console.error('Failed:', err);
    }
};

main();

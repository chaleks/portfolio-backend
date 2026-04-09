const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// File paths
const INQUIRIES_FILE = path.join(__dirname, 'inquiries.json');

// Create file if it doesn't exist
if (!fs.existsSync(INQUIRIES_FILE)) {
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify([], null, 2));
    console.log('✅ Created inquiries.json file');
}

// ========== API ENDPOINTS ==========

// Get all inquiries
app.get('/api/inquiries', (req, res) => {
    try {
        const data = fs.readFileSync(INQUIRIES_FILE, 'utf8');
        const inquiries = JSON.parse(data);
        console.log(`📋 Sent ${inquiries.length} inquiries`);
        res.json(inquiries);
    } catch (error) {
        console.error('Error:', error);
        res.json([]);
    }
});

// Save new inquiry
app.post('/api/inquiries', (req, res) => {
    try {
        const { fullName, businessName, email, phone, service, projectScope, budget, description, startDate } = req.body;
        
        console.log('📝 Received inquiry from:', fullName);
        
        const data = fs.readFileSync(INQUIRIES_FILE, 'utf8');
        const inquiries = JSON.parse(data);
        
        const newInquiry = {
            id: Date.now(),
            fullName: fullName || 'Not provided',
            businessName: businessName || '',
            email: email || 'Not provided',
            phone: phone || 'Not provided',
            service: service || 'Not specified',
            projectScope: projectScope || '',
            budget: budget || '',
            description: description || '',
            startDate: startDate || '',
            date: new Date().toLocaleString(),
            status: 'pending'
        };
        
        inquiries.push(newInquiry);
        fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries, null, 2));
        
        console.log(`✅ Saved inquiry. Total: ${inquiries.length}`);
        
        res.json({ 
            success: true, 
            message: 'Thank you! I will contact you within 24 hours.' 
        });
    } catch (error) {
        console.error('Error:', error);
        res.json({ success: false, message: 'Error saving. Please try again.' });
    }
});

// Update inquiry status
app.post('/api/inquiries/update', (req, res) => {
    try {
        const { id, status } = req.body;
        console.log(`📝 Updating inquiry ${id} to ${status}`);
        
        const data = fs.readFileSync(INQUIRIES_FILE, 'utf8');
        const inquiries = JSON.parse(data);
        
        const index = inquiries.findIndex(i => i.id == id);
        if (index !== -1) {
            inquiries[index].status = status;
            fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries, null, 2));
            console.log(`✅ Updated inquiry ${id} to ${status}`);
            res.json({ success: true });
        } else {
            console.log(`❌ Inquiry ${id} not found`);
            res.json({ success: false });
        }
    } catch (error) {
        console.error('Error:', error);
        res.json({ success: false });
    }
});

// DELETE inquiry - FIXED VERSION
app.delete('/api/inquiries/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        console.log(`🗑️ DELETE request for ID: ${id}`);
        
        // Read current inquiries
        const data = fs.readFileSync(INQUIRIES_FILE, 'utf8');
        let inquiries = JSON.parse(data);
        
        console.log(`Current inquiries count: ${inquiries.length}`);
        
        // Find the inquiry to delete
        const found = inquiries.find(i => i.id === id);
        
        if (!found) {
            console.log(`❌ Inquiry with ID ${id} not found`);
            return res.status(404).json({ 
                success: false, 
                message: 'Inquiry not found' 
            });
        }
        
        // Filter out the inquiry to delete
        const filteredInquiries = inquiries.filter(i => i.id !== id);
        
        // Save filtered array
        fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(filteredInquiries, null, 2));
        
        console.log(`✅ Deleted inquiry ID: ${id}`);
        console.log(`Remaining inquiries: ${filteredInquiries.length}`);
        
        res.json({ 
            success: true, 
            message: 'Inquiry deleted successfully',
            remaining: filteredInquiries.length
        });
        
    } catch (error) {
        console.error('❌ Error deleting:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error deleting inquiry' 
        });
    }
});

// Visitor counter
let visitorCount = 0;
app.get('/api/visitors', (req, res) => {
    visitorCount++;
    res.json({ count: visitorCount });
});

// Start server
app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('✅ CHALA FEYISA PORTFOLIO - RUNNING!');
    console.log('========================================');
    console.log(`📁 Website: http://localhost:${PORT}`);
    console.log(`🔐 Admin: http://localhost:${PORT}/admin.html`);
    console.log(`📊 Data file: ${INQUIRIES_FILE}`);
    console.log('========================================\n');
});
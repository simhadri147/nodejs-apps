require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const collaborationRoutes = require('./routes/collaborationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const passportRoutes = require('./routes/passportRoutes');
const aadhaarRoutes = require('./routes/aadhaarRoutes');
const panRoutes = require('./routes/panRoutes');
const dlRoutes = require('./routes/drivingLicenceRoutes');
const govtJobRoutes = require('./routes/govtJobRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const voterIdRoutes = require('./routes/voterIdRoutes');
const customServiceRoutes = require('./routes/customServiceRoutes');
const expertRoutes = require('./routes/expertRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/collaboration-requests', collaborationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/aadhaar-requests', aadhaarRoutes);
app.use('/api/pan-requests', panRoutes);
app.use('/api/passport-requests', passportRoutes);
app.use('/api/driving-licence-requests', dlRoutes);
app.use('/api/govt-job-requests', govtJobRoutes);
app.use('/api/resume-requests', resumeRoutes);
app.use('/api/voter-id-requests', voterIdRoutes);
app.use('/api/custom-service-requests', customServiceRoutes);
app.use('/api/expert', expertRoutes);

app.get('/', (req, res) => {
  res.send('Virtual Net Hub API is running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', (err) => {
  if (err) {
    console.error('SERVER FAILED TO START:', err);
    process.exit(1);
  }
  console.log(`🚀 Virtual Net Hub Server is active on port ${PORT}`);
}).on('error', (err) => {
  console.error('SERVER ERROR EVENT:', err);
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
  }
  process.exit(1);
});

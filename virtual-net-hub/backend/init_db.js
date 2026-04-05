const pool = require('./db');

const createTables = async () => {
  const dropQueries = `
    DROP TABLE IF EXISTS notifications;
    DROP TABLE IF EXISTS custom_service_requests;
    DROP TABLE IF EXISTS govt_job_requests;
    DROP TABLE IF EXISTS resume_requests;
    DROP TABLE IF EXISTS voter_id_requests;
    DROP TABLE IF EXISTS aadhaar_requests;
    DROP TABLE IF EXISTS pan_requests;
    DROP TABLE IF EXISTS passport_requests;
    DROP TABLE IF EXISTS driving_licence_requests;
    DROP TABLE IF EXISTS collaboration_requests;
    DROP TABLE IF EXISTS collaborations;
    DROP TABLE IF EXISTS services;
    DROP TABLE IF EXISTS jobs;
    DROP TABLE IF EXISTS users;
  `;

  const queries = `
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      phone VARCHAR(20) UNIQUE NOT NULL,
      name VARCHAR(100),
      email VARCHAR(150),
      profile_photo TEXT,
      role VARCHAR(50) DEFAULT 'User',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE jobs (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      company VARCHAR(255) NOT NULL,
      job_link TEXT,
      category VARCHAR(100) DEFAULT 'Other',
      is_verified BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE services (
      id SERIAL PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      category VARCHAR(100),
      description TEXT,
      provider VARCHAR(200),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE collaboration_requests (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      type VARCHAR(50) NOT NULL,
      description TEXT NOT NULL,
      contact VARCHAR(150) NOT NULL,
      location VARCHAR(200),
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE aadhaar_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      update_type VARCHAR(50) NOT NULL,
      document_name TEXT,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE pan_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      request_type VARCHAR(50) NOT NULL,
      correction_type VARCHAR(100),
      document_name TEXT,
      photo_provided BOOLEAN DEFAULT FALSE,
      signature_provided BOOLEAN DEFAULT FALSE,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE passport_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      request_type VARCHAR(50) NOT NULL,
      passport_type VARCHAR(50) DEFAULT 'Normal',
      document_name TEXT,
      photo_provided BOOLEAN DEFAULT FALSE,
      signature_provided BOOLEAN DEFAULT FALSE,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE driving_licence_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      service_type VARCHAR(50) NOT NULL,
      vehicle_type VARCHAR(50),
      document_name TEXT,
      photo_provided BOOLEAN DEFAULT FALSE,
      signature_provided BOOLEAN DEFAULT FALSE,
      slot_date DATE,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE govt_job_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      job_name VARCHAR(200) NOT NULL,
      qualification VARCHAR(100),
      document_name TEXT,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE resume_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      email VARCHAR(100) NOT NULL,
      qualification VARCHAR(100),
      skills TEXT,
      experience TEXT,
      document_name TEXT,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE voter_id_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      request_type VARCHAR(50) NOT NULL,
      document_name TEXT,
      photo_provided BOOLEAN DEFAULT FALSE,
      signature_provided BOOLEAN DEFAULT FALSE,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE custom_service_requests (
      id SERIAL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      service_title VARCHAR(200),
      description TEXT NOT NULL,
      document_name TEXT,
      auto_tag VARCHAR(50) DEFAULT 'General',
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    console.log('Dropping old tables...');
    await pool.query(dropQueries);
    console.log('Creating database tables...');
    await pool.query(queries);
    // Seed Data (Optional, only if tables are empty)
    const tableCounts = await Promise.all([
      pool.query('SELECT COUNT(*) FROM jobs'),
      pool.query('SELECT COUNT(*) FROM services')
    ]);

    if (parseInt(tableCounts[0].rows[0].count) === 0) {
      console.log('Seeding Jobs...');
      await pool.query(`
        INSERT INTO jobs (title, description, company, is_verified, job_link) VALUES 
        ('Software Developer', 'Looking for a React Native developer to join our team in Kurnool.', 'Virtual Net Hub', true, 'https://virtualnethub.com/jobs/1'),
        ('Branch Manager', 'Oversee daily operations at our Kurnool branch. 5+ years experience required.', 'Kurnool Finance', true, 'https://kurnoolfinance.in/careers'),
        ('Content Writer', 'Creative writer needed for local news and community updates.', 'Kurnool News Hub', true, ''),
        ('Data Entry Operator', 'Quick and accurate data entry for government documentation projects.', 'City Services Agency', true, ''),
        ('Frontend Designer', 'Help us build beautiful user interfaces for our clients.', 'AP Tech Solutions', true, 'https://aptech.co/join')
      `);
    }

    if (parseInt(tableCounts[1].rows[0].count) === 0) {
      console.log('Seeding Services...');
      await pool.query(`
        INSERT INTO services (name, description, provider) VALUES 
        ('PAN Card Update', 'New PAN card application, corrections, and digital reprints.', 'Government Services Hub'),
        ('Passport Appointment', 'Schedules your appointment at the local Passport Seva Kendra.', 'Pass-Port Pros'),
        ('Professional Resume', 'Get a modern, recruiter-friendly resume in 24 hours.', 'Resume Masters'),
        ('GST Registration', 'Fast-track GST registration for your new business in Kurnool.', 'Fin-Consult Kurnool'),
        ('Aadhaar Mobile Link', 'Update your mobile number or address on your Aadhaar card.', 'Digital Seva Kendra')
      `);
    }

    console.log('Tables created and seeded successfully.');
  } catch (err) {
    console.error('Error creating/seeding tables:', err);
  } finally {
    pool.end();
  }
};

createTables();

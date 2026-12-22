-- Contact Information Table
CREATE TABLE IF NOT EXISTS contact_info (
  id INT PRIMARY KEY DEFAULT 1,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL,
  alt_email VARCHAR(100),
  address TEXT NOT NULL,
  city VARCHAR(50),
  state VARCHAR(50),
  zip VARCHAR(10),
  country VARCHAR(50),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Social Media Links Table
CREATE TABLE IF NOT EXISTS social_media (
  id INT PRIMARY KEY AUTO_INCREMENT,
  platform VARCHAR(50) NOT NULL UNIQUE,
  url VARCHAR(500) NOT NULL,
  icon VARCHAR(50),
  active BOOLEAN DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default contact info
INSERT INTO contact_info (phone, email, alt_email, address, city, state, zip, country) 
VALUES ('+91 85917 07679', 'info@visanix.in', 'operations@trouvailleservices.com', 
        'Office no 35, Cine Prime Mall, Kanakiya Road, Beverly Park, Mira Road East', 'Thane', 'Maharashtra', '401107', 'India')
ON DUPLICATE KEY UPDATE phone = VALUES(phone), email = VALUES(email);

-- Insert default social media links
INSERT INTO social_media (platform, url, icon) VALUES
('instagram', 'https://www.instagram.com/trouvailleservices/', 'instagram'),
('linkedin', 'https://www.linkedin.com/in/trouvaille-visa-services-b500b437a/', 'linkedin'),
('facebook', 'https://www.facebook.com/profile.php?id=61597740876054', 'facebook')
ON DUPLICATE KEY UPDATE url = VALUES(url);

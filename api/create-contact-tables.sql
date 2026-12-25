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

-- Note: Contact info and social media links are managed via the Admin Dashboard
-- No hardcoded defaults - populate via admin panel

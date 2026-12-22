-- Create branches table
CREATE TABLE IF NOT EXISTS branches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  zip VARCHAR(20),
  country VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  opening_hours VARCHAR(255),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default branch (VisaNix head office)
INSERT INTO branches (name, address, city, state, zip, country, phone, email, opening_hours, is_active)
VALUES (
  'VisaNix Head Office',
  'Office No. 35, New Cine Prime Mall, Beverly Park, Kanakiya Road',
  'Mira Road East',
  'Maharashtra',
  '401107',
  'India',
  '+91 85917 07679',
  'info@visanix.in',
  'Mon–Fri: 10:00 AM – 7:00 PM, Saturdays: 10:00 AM – 4:00 PM',
  1
)
ON DUPLICATE KEY UPDATE
  phone = phone;

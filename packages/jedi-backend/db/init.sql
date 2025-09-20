-- Create social_media table and seed data
CREATE TABLE IF NOT EXISTS social_media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fa_icon VARCHAR(128) NOT NULL,
  username VARCHAR(128) NOT NULL,
  url VARCHAR(512) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO social_media (fa_icon, username, url)
VALUES
  ('fa-twitter', 'tsuki', 'https://twitter.com/tsuki'),
  ('fa-github', 'tsuki', 'https://github.com/tsuki');

-- Create simple theme table
CREATE TABLE IF NOT EXISTS theme (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) DEFAULT 'default',
  primary_color VARCHAR(32) DEFAULT '#111827',
  secondary_color VARCHAR(32) DEFAULT '#FFFFFF',
  font VARCHAR(128) DEFAULT 'Inter, system-ui, sans-serif',
  logo_url VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO theme (name, primary_color, secondary_color, font, logo_url)
VALUES ('default', '#111827', '#FFFFFF', 'Inter, system-ui, sans-serif', '');

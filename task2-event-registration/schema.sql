CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE
);

CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  date TIMESTAMP NOT NULL,
  location VARCHAR(150) NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0)
);

CREATE TABLE registrations (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, event_id)
);

INSERT INTO events (title, description, date, location, capacity) VALUES
('Tech Meetup', 'Networking night', '2027-01-15 18:00', 'Adama', 50),
('Node Workshop', 'Build an API', '2027-01-22 09:00', 'ASTU', 2);
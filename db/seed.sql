-- TESTDATA FÖR BOKNINGSSYSTEMET
-- Körs EFTER schema.sql, från VS Code med: npm run db:seed
-- Ordningen är viktig: users och rooms först, bookings sist.

-- Alla har testlösenordet från README, hashat med bcrypt.
INSERT INTO users (username, password_hash, role)
VALUES
('admin', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'Admin'),
('sima', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('anna', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('erik', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('lisa', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('omar', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('maria', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User'),
('johan', '$2b$10$6X102Nm.W7vjwi.Z8AlEVeGfNCgZpqRG9l/BVaCIqzz.0A.cOhJme', 'User');

-- Rum (7 st): tre konferensrum och fyra arbetsplatser
INSERT INTO rooms (name, capacity, type)
VALUES
('Holmen', 8, 'conference'),
('Fjärden', 4, 'conference'),
('Viken', 1, 'workspace'),
('Bäcken', 1, 'workspace'),
('Lövet', 1, 'workspace'),
('Stenen', 1, 'workspace'),
('Ön', 12, 'conference');

-- Bokningar: user_id och room_id pekar på raderna ovan
-- Holmen (1) är FULLBOKAT 16/11 kl 09–17: tre bokningar direkt efter varandra.
-- Bäcken (4) är FULLBOKAD hela dagen 16/11.
-- Ön (7) har inga bokningar alls: alltid ledigt.
INSERT INTO bookings (user_id, room_id, start_time, end_time)
VALUES
(2, 1, '2026-11-16 09:00', '2026-11-16 11:00'),  -- sima, Holmen
(3, 1, '2026-11-16 11:00', '2026-11-16 13:00'),  -- anna, Holmen
(4, 1, '2026-11-16 13:00', '2026-11-16 17:00'),  -- erik, Holmen
(5, 2, '2026-11-16 10:00', '2026-11-16 12:00'),  -- lisa, Fjärden
(6, 3, '2026-11-17 09:00', '2026-11-17 16:00'),  -- omar, Viken
(2, 4, '2026-11-16 08:00', '2026-11-16 17:00'),  -- sima, Bäcken hela dagen
(7, 5, '2026-11-16 08:00', '2026-11-16 12:00'),  -- maria, Lövet förmiddag
(8, 6, '2026-11-18 08:00', '2026-11-18 17:00');  -- johan, Stenen



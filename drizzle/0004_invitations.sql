CREATE TABLE IF NOT EXISTS tv_invitations (
  player_code TEXT PRIMARY KEY,
  room_code TEXT NOT NULL UNIQUE REFERENCES tv_rooms(code) ON DELETE CASCADE,
  owner TEXT NOT NULL
);

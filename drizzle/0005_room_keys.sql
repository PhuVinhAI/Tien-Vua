-- Each change advances the room's invitation version in the same write as
-- the seat change. Keep older keys reserved until the room is deleted.
CREATE TABLE IF NOT EXISTS tv_room_keys (
  player_code TEXT PRIMARY KEY,
  room_code TEXT NOT NULL REFERENCES tv_rooms(code) ON DELETE CASCADE,
  owner TEXT NOT NULL,
  version INTEGER NOT NULL,
  UNIQUE (room_code, version)
);

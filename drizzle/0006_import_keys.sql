INSERT OR IGNORE INTO tv_room_keys (player_code,room_code,owner,version)
SELECT player_code,room_code,owner,0 FROM tv_invitations;

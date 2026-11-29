-- Optional color motif a client can enter for their event (up to 100 characters).
ALTER TABLE booking ADD COLUMN IF NOT EXISTS color_motif VARCHAR(100);

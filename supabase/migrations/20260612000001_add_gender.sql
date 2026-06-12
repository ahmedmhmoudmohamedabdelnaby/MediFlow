ALTER TABLE patients ADD COLUMN gender text CHECK (gender IN ('male', 'female', 'other'));

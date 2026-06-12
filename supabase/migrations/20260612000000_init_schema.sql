-- 1. Create helper function to extract clinic_id from auth JWT
CREATE OR REPLACE FUNCTION get_current_clinic_id()
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'clinic_id')::uuid,
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'clinic_id')::uuid,
    (SELECT clinic_id FROM public.users WHERE id = auth.uid())
  );
$$;


-- 2. Create tables
CREATE TABLE clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  email text,
  logo_url text,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE users (
  id uuid PRIMARY KEY, -- references auth.users(id) on delete cascade
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'doctor', 'reception', 'accountant')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  specialty text NOT NULL,
  working_hours jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  dob date,
  chronic text,
  allergies text,
  blood_type text CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'confirmed', 'completed', 'cancelled')) NOT NULL,
  notes text,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  status text DEFAULT 'pending' CHECK (status IN ('paid', 'pending', 'cancelled')) NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE available_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE NOT NULL,
  clinic_id uuid REFERENCES clinics(id) ON DELETE CASCADE NOT NULL, -- Add clinic_id for direct isolation
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_booked boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE (doctor_id, date, start_time)
);

-- 3. Enable Row Level Security (RLS) on all tables
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE available_slots ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies for Clinic Isolation
-- Clinics Policy
CREATE POLICY "clinic_isolation" ON clinics
  FOR ALL
  USING (id = get_current_clinic_id())
  WITH CHECK (id = get_current_clinic_id());

-- Users Policy
CREATE POLICY "clinic_isolation" ON users
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- Doctors Policy
CREATE POLICY "clinic_isolation" ON doctors
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- Patients Policy
CREATE POLICY "clinic_isolation" ON patients
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- Appointments Policy
CREATE POLICY "clinic_isolation" ON appointments
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- Invoices Policy
CREATE POLICY "clinic_isolation" ON invoices
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- Available Slots Policy
CREATE POLICY "clinic_isolation" ON available_slots
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- 5. Indexes for optimization
CREATE INDEX idx_users_clinic_id ON users(clinic_id);
CREATE INDEX idx_doctors_clinic_id ON doctors(clinic_id);
CREATE INDEX idx_patients_clinic_id ON patients(clinic_id);
CREATE INDEX idx_appointments_clinic_id ON appointments(clinic_id);
CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, date);
CREATE INDEX idx_invoices_clinic_id ON invoices(clinic_id);
CREATE INDEX idx_available_slots_clinic_id ON available_slots(clinic_id);
CREATE INDEX idx_available_slots_doc_date ON available_slots(doctor_id, date);

-- Sprint 2: Revised RLS Policies

-- Create helper functions for RLS
CREATE OR REPLACE FUNCTION get_current_user_role_name()
RETURNS text AS $$
DECLARE
    u_role text;
BEGIN
    SELECT role INTO u_role FROM public.users WHERE id = auth.uid();
    RETURN u_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_current_user_doctor_id()
RETURNS uuid AS $$
DECLARE
    doc_id uuid;
BEGIN
    SELECT doctor_id INTO doc_id FROM public.users WHERE id = auth.uid();
    RETURN doc_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 1. Appointments Policy
DROP POLICY IF EXISTS "clinic_isolation" ON appointments;
CREATE POLICY "clinic_isolation" ON appointments
  FOR ALL
  USING (
    clinic_id = get_current_clinic_id()
    AND (
      get_current_user_role_name() != 'doctor'
      OR doctor_id = get_current_user_doctor_id()
    )
  )
  WITH CHECK (
    clinic_id = get_current_clinic_id()
    AND (
      get_current_user_role_name() != 'doctor'
      OR doctor_id = get_current_user_doctor_id()
    )
  );

-- 2. Patients Policy
DROP POLICY IF EXISTS "clinic_isolation" ON patients;
CREATE POLICY "clinic_isolation" ON patients
  FOR ALL
  USING (
    clinic_id = get_current_clinic_id()
    AND (
      get_current_user_role_name() != 'doctor'
      OR EXISTS (
          SELECT 1 FROM appointments a 
          WHERE a.patient_id = patients.id 
          AND a.doctor_id = get_current_user_doctor_id()
      )
    )
  )
  WITH CHECK (
    clinic_id = get_current_clinic_id()
    -- Doctor may not be able to CREATE a patient if they don't have an appointment yet under strict EXISTS check,
    -- but we allow creation as long as it's within the clinic. The USING clause will hide it immediately if no appointment exists.
    -- To allow doctor to insert safely:
    AND (
      get_current_user_role_name() != 'doctor'
      OR true -- allow insert/update within clinic, but USING restricts visibility.
    )
  );

-- 3. Invoices Policy (Remains clinic_id isolation)
DROP POLICY IF EXISTS "clinic_isolation" ON invoices;
CREATE POLICY "clinic_isolation" ON invoices
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (clinic_id = get_current_clinic_id());

-- 4. Users Policy
DROP POLICY IF EXISTS "clinic_isolation" ON users;
CREATE POLICY "clinic_isolation" ON users
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (
    clinic_id = get_current_clinic_id()
    AND get_current_user_role_name() = 'admin'
  );

-- 5. Doctors Policy
DROP POLICY IF EXISTS "clinic_isolation" ON doctors;
CREATE POLICY "clinic_isolation" ON doctors
  FOR ALL
  USING (clinic_id = get_current_clinic_id())
  WITH CHECK (
    clinic_id = get_current_clinic_id()
    AND get_current_user_role_name() = 'admin'
  );

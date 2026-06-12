-- Phase 1: Database & RBAC Foundation

-- 1. Create Roles Table
CREATE TABLE IF NOT EXISTS roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    description text
);

-- 2. Create Permissions Table
CREATE TABLE IF NOT EXISTS permissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    description text
);

-- 3. Create Role_Permissions Mapping Table
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id uuid REFERENCES roles(id) ON DELETE CASCADE,
    permission_id uuid REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 4. Insert default roles
INSERT INTO roles (name, description) VALUES
('admin', 'المدير'),
('doctor', 'الطبيب'),
('reception', 'موظف الاستقبال'),
('accountant', 'المحاسب')
ON CONFLICT (name) DO NOTHING;

-- 5. Insert permissions
INSERT INTO permissions (name, description) VALUES
('patient.view', 'عرض المرضى'),
('patient.create', 'إضافة مريض'),
('patient.edit', 'تعديل مريض'),
('patient.delete', 'حذف مريض'),
('appointment.view', 'عرض المواعيد'),
('appointment.create', 'إضافة موعد'),
('appointment.edit', 'تعديل موعد'),
('appointment.cancel', 'إلغاء موعد'),
('invoice.view', 'عرض الفواتير'),
('invoice.create', 'إنشاء فاتورة'),
('invoice.edit', 'تعديل فاتورة'),
('invoice.pay', 'دفع فاتورة'),
('invoice.report.view', 'عرض التقارير المالية'),
('settings.manage', 'إدارة الإعدادات'),
('team.manage', 'إدارة الفريق'),
('role.manage', 'إدارة الصلاحيات'),
('emr.view', 'عرض السجل الطبي'),
('emr.edit', 'تعديل السجل الطبي'),
('prescription.create', 'إنشاء روشتة'),
('prescription.view', 'عرض روشتة')
ON CONFLICT (name) DO NOTHING;

-- 6. Map permissions to roles
DO $$
DECLARE
    admin_id uuid;
    doctor_id uuid;
    reception_id uuid;
    accountant_id uuid;
BEGIN
    SELECT id INTO admin_id FROM roles WHERE name = 'admin';
    SELECT id INTO doctor_id FROM roles WHERE name = 'doctor';
    SELECT id INTO reception_id FROM roles WHERE name = 'reception';
    SELECT id INTO accountant_id FROM roles WHERE name = 'accountant';

    -- Admin: All permissions
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT admin_id, id FROM permissions
    ON CONFLICT DO NOTHING;

    -- Doctor:
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT doctor_id, id FROM permissions WHERE name IN (
        'emr.view', 'emr.edit', 'prescription.create', 'prescription.view', 'appointment.view'
    )
    ON CONFLICT DO NOTHING;

    -- Reception:
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT reception_id, id FROM permissions WHERE name IN (
        'patient.view', 'patient.create', 'patient.edit',
        'appointment.view', 'appointment.create', 'appointment.edit', 'appointment.cancel',
        'invoice.create'
    )
    ON CONFLICT DO NOTHING;

    -- Accountant:
    INSERT INTO role_permissions (role_id, permission_id)
    SELECT accountant_id, id FROM permissions WHERE name IN (
        'invoice.view', 'invoice.pay', 'invoice.report.view'
    )
    ON CONFLICT DO NOTHING;
END $$;

-- 7. Modify users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS role_id uuid REFERENCES roles(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS doctor_id uuid REFERENCES doctors(id) ON DELETE SET NULL;

-- Migrate existing roles to role_id
UPDATE users u
SET role_id = r.id
FROM roles r
WHERE u.role = r.name AND u.role_id IS NULL;

-- Update existing users who are doctors
UPDATE users u
SET doctor_id = d.id
FROM doctors d
WHERE d.user_id = u.id AND u.doctor_id IS NULL;

-- 8. Add helper functions for permissions
CREATE OR REPLACE FUNCTION user_has_permission(user_uid uuid, perm_name text)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
    u_role_id uuid;
    has_perm boolean;
BEGIN
    SELECT role_id INTO u_role_id FROM public.users WHERE id = user_uid;
    IF u_role_id IS NULL THEN
        RETURN false;
    END IF;

    SELECT EXISTS (
        SELECT 1 
        FROM role_permissions rp
        JOIN permissions p ON rp.permission_id = p.id
        WHERE rp.role_id = u_role_id AND p.name = perm_name
    ) INTO has_perm;

    RETURN has_perm;
END;
$$;

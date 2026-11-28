# Nroma Agency — Secure Admin Account Provisioning Guide

## Primary Super Admin Account
- **Email:** `marketing@nroma.co`
- **Role:** `admin` (Stored securely in `public.profiles`)
- **Status:** `active`

---

## Security Principles
1. **No Hardcoded Credentials:** Passwords must NEVER be stored in source code, migrations, scripts, or environment variables.
2. **No Public Registration:** Admin accounts cannot be created via public sign-up forms.
3. **Database Authorization:** Authentication verifies identity, but authorization is enforced server-side by checking the user's UUID in `public.profiles` (`role = 'admin'` and `status = 'active'`).
4. **Defense-in-Depth:** Protected dashboard routes (`/dashboard/*`) are guarded by server-side middleware and per-page authorization checks.

---

## Step-by-Step Provisioning Procedure

### Step 1: Create the User in Supabase Auth
1. Log into the official **Supabase Dashboard**: [https://supabase.com/dashboard/project/ldhadmivjgrcagxmlrfg](https://supabase.com/dashboard/project/ldhadmivjgrcagxmlrfg)
2. In the left navigation menu, go to **Authentication** > **Users**.
3. Click the **Add User** button and select **Create User**.
4. Enter:
   - **User Email:** `marketing@nroma.co`
   - **Password:** Enter a strong, secure administrative password (at least 16+ characters recommended).
   - Check **Auto Confirm User?** to ensure the email is immediately verified without requiring confirmation link clicking.
5. Click **Create User**.
6. Copy the generated **User UID** (UUID).

---

### Step 2: Assign the Admin Role in the Database
In the Supabase Dashboard, go to **SQL Editor** and run the following secure administrative query:

```sql
SELECT public.provision_nroma_admin_user('marketing@nroma.co');
```

Alternatively, you can assign it directly by the user's UUID:

```sql
UPDATE public.profiles
SET role = 'admin', status = 'active', updated_at = now()
WHERE email = 'marketing@nroma.co';
```

---

### Step 3: Verify Admin Privileges
Run this verification query in the **SQL Editor**:

```sql
SELECT u.id, u.email, p.role, p.status
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'marketing@nroma.co';
```

Expected result:
```json
[
  {
    "id": "<user-uuid>",
    "email": "marketing@nroma.co",
    "role": "admin",
    "status": "active"
  }
]
```

---

### Step 4: Login to the Nroma Dashboard
1. Open `https://nroma.co/dashboard/login/` (or `http://localhost:4321/dashboard/login/` in local dev).
2. Enter `marketing@nroma.co` and your secure password.
3. Upon authentication, you will be redirected to `/dashboard/`.
4. If an unauthorized user or non-admin attempts to log in, they will receive a **403 Forbidden** access denied response.


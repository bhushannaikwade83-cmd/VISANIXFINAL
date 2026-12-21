# VisaNix Secure PHP Backend

## Security Features

✅ **Bcrypt password hashing** - Industry-standard password hashing
✅ **JWT token authentication** - Stateless, secure token-based auth
✅ **Prepared statements** - SQL injection prevention
✅ **Input validation & sanitization** - Prevents XSS and injection attacks
✅ **Rate limiting** - Protects against brute force and spam
✅ **CORS security** - Only allows requests from visanix.in
✅ **HTTPS enforcement** - API only works over HTTPS
✅ **Security headers** - X-Content-Type-Options, X-Frame-Options, etc.
✅ **Error handling** - Errors logged server-side, not exposed to clients
✅ **Environment variables** - Secrets stored in .env, not in code

## Deployment Steps

### 1. Create Database & User in cPanel

1. Go to **cPanel → MySQL Databases**
2. Database: `digitrix_visanix`
3. User: `digitrix_visanix` with password `visanix@70`
4. Add user to database with ALL privileges

### 2. Upload Files to Server

Using FTP/SFTP or cPanel File Manager, upload to: `/public_html/visanix/`

```
/public_html/visanix/
├── api/
│   ├── config.php
│   ├── admin-auth-api.php
│   ├── enquiry-api.php
│   ├── .htaccess
│   ├── .env
│   └── uploads/ (create this folder)
└── error.log (created automatically)
```

**Important:** Never commit `.env` with real credentials. Use `.env.example` as template.

### 3. Create .env File

```bash
# In cPanel File Manager, create /public_html/visanix/api/.env with:
DB_HOST=localhost
DB_USER=digitrix_visanix
DB_PASS=visanix@70
DB_NAME=digitrix_visanix
JWT_SECRET=generate-with-php-command-below
```

Generate JWT_SECRET:
```bash
php -r "echo bin2hex(random_bytes(32));"
```

### 4. Run SQL Setup Files

In cPanel **phpMyAdmin**:

1. Select database `digitrix_visanix`
2. Click **Import**
3. Upload `api/admin-auth-setup.sql`
4. Click **Go**
5. Repeat for `api/enquiry-setup.sql`

### 5. Create First Admin User

Generate password hash:
```bash
php -r "echo password_hash('your-secure-password', PASSWORD_BCRYPT) . PHP_EOL;"
```

In phpMyAdmin, run:
```sql
INSERT INTO admin_users (username, email, password_hash) 
VALUES ('admin', 'admin@visanix.in', 'HASH_FROM_ABOVE');
```

### 6. Set Folder Permissions

```bash
# Via SSH or cPanel Terminal:
chmod 755 /public_html/visanix/
chmod 755 /public_html/visanix/api/
chmod 644 /public_html/visanix/api/*.php
chmod 755 /public_html/visanix/uploads/
chmod 644 /public_html/visanix/api/.htaccess
```

### 7. Test API Endpoints

**Login:**
```bash
curl -X POST "https://api1.digitrixmedia.com/visanix/api/admin-auth?action=login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@visanix.in","password":"your-password"}'
```

**Submit Enquiry:**
```bash
curl -X POST "https://api1.digitrixmedia.com/visanix/api/enquiry?action=submit" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@example.com",
    "phone":"+918591707679",
    "message":"I need visa assistance",
    "service":"Visa Facilitation"
  }'
```

**List Enquiries (with token):**
```bash
curl "https://api1.digitrixmedia.com/visanix/api/enquiry?action=list" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## API Endpoints

### Authentication

**POST** `/api/admin-auth?action=login`
- Body: `{"email": "...", "password": "..."}`
- Returns: `{token, username, email}`

**POST** `/api/admin-auth?action=verify`
- Header: `Authorization: Bearer <token>`
- Returns: User data if valid

**POST** `/api/admin-auth?action=change-password`
- Header: `Authorization: Bearer <token>`
- Body: `{current_password, new_password, confirm_password}`

### Enquiries

**POST** `/api/enquiry?action=submit`
- Body: `{name, email, phone, message, service}`
- Returns: Submission confirmation

**GET** `/api/enquiry?action=list&page=1`
- Header: `Authorization: Bearer <token>`
- Returns: Paginated enquiries list

**POST** `/api/enquiry?action=mark-read`
- Header: `Authorization: Bearer <token>`
- Body: `{id, status: "read"}`

**POST** `/api/enquiry?action=delete`
- Header: `Authorization: Bearer <token>`
- Body: `{id}`

## Security Best Practices

1. **Keep .env secure** - Never commit, never expose credentials
2. **Change JWT_SECRET** - Generate a strong random secret
3. **Change admin password** - Use a strong, unique password
4. **Monitor logs** - Check `/public_html/error.log` for suspicious activity
5. **Enable HTTPS** - Already enforced in config.php
6. **Regular backups** - Backup database and files regularly
7. **Update PHP** - Keep PHP version current
8. **Disable file execution in uploads** - Add this to `/public_html/visanix/uploads/.htaccess`:
   ```
   <FilesMatch "\.(php|phtml|php3|php4|php5|phtml|shtml|exe|com|bat|js|css)$">
       Deny from all
   </FilesMatch>
   ```

## Troubleshooting

**"Database connection failed"**
- Check DB credentials in .env
- Verify user has database access in cPanel

**"HTTPS required"**
- API only works over HTTPS
- Ensure your domain has SSL certificate

**"Invalid or expired token"**
- Token expires after 24 hours
- Login again to get new token

**"Too many requests"**
- Rate limit: 5 submissions per IP per hour
- Wait 1 hour before trying again

## Monitoring

Check error logs regularly:
```bash
tail -f /public_html/error.log
```

Look for:
- SQL errors
- Failed login attempts
- API access patterns
- Unusual IP addresses

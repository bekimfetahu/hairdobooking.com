# Incident Response Runbook: Next.js / Plesk Malware Cleanup (`kworkerd` / `.guard` / Tor)

## Why This Happened (Root Cause)
Unpatched versions of **Next.js (`16.0.0`)** and **React (`19.2.0`)** contain critical unauthenticated Remote Code Execution (RCE) flaws in React Server Components (`CVE-2025-55182` / `CVE-2025-66478` and 2026 advisories). Automated bots scan public Next.js domains and inject a payload via a single HTTP POST request—even on QA/staging subdomains—without needing credentials.

> **Golden Rule:** Never redeploy an unpatched `package.json` from Git. Always commit patched versions of `next` and `react` to your repository first.

---

## Phase 1: Confirm & Inspect the Compromise

Log in via SSH as your `sysadmin` (sudo) user and check for the three signature processes (`redis-server` cryptominer, `tor` C2 backdoor, and fake `kworker` watchdog) running under the `booking` web user:

```bash
# 1. Check active processes under the Plesk domain user
ps -u booking -f

# 2. Check resource-heavy or disguised processes
top -u booking

# 3. Verify executable paths of suspicious PIDs (replace <PID> with actual PIDs)
sudo ls -la /proc/<PID1>/exe /proc/<PID2>/exe /proc/<PID3>/exe
```

**Malware Indicators to Look For:**
- `redis-server` running as `booking` (usually linked to `/memfd:kworkerd (deleted)` and eating high RAM/CPU)
- `tor` running as `booking` (usually linked to `/var/tmp/.kworkerd/.d/tor`)
- `kworker/u16:2` (without square brackets `[ ]`) owned by `booking` (usually linked to `/dev/shm/.guard`)

---

## Phase 2: Eradicate Persistence & Malware Files (Run as `sysadmin`)

> **Important:** Delete the files on disk and clean persistence hooks **before** killing the processes, otherwise `.guard` will immediately respawn them.

```bash
# 1. Clean malicious login hook in .profile
echo "# ~/.profile" | sudo tee /var/www/vhosts/https://hairdobooking.com
sudo chmod 644 /var/www/vhosts/https://hairdobooking.com

# 2. Delete hidden payload directories on disk and inside Apache's PrivateTmp sandbox
sudo rm -rf /var/www/vhosts/https://hairdobooking.com
sudo rm -rf /var/tmp/systemd-private-*-apache2.service-*/tmp/.kworkerd
sudo rm -rf /tmp/systemd-private-*-apache2.service-*/tmp/.redis-server.pid
sudo rm -f /tmp/.redis-server.pid
sudo rm -rf /var/tmp/.kworkerd
sudo rm -rf /dev/shm/.guard

# 3. Clean booking's crontab (delete any @reboot line; keep ONLY the Plesk Laravel scheduler)
sudo crontab -u booking -e
```

**Verify `booking`'s crontab contains ONLY:**
```cron
#@desc: Extension laravel
SHELL="/bin/bash"
* * * * * /opt/plesk/php/8.3/bin/php '/var/www/vhosts/https://hairdobooking.com' 'schedule:run'
```

---

## Phase 3: Terminate Malware & Restart Services (Run as `sysadmin`)

```bash
# 1. Kill all processes belonging to booking (terminates miner, tor, and watchdog simultaneously)
sudo pkill -9 -u booking

# 2. Restart Apache2 so Phusion Passenger creates clean PrivateTmp sandboxes
sudo systemctl restart apache2

# 3. Confirm only legitimate Laravel/Passenger/SSH processes remain
ps -u booking -f
```

---

## Phase 4: Audit for Leftover Backdoors or Modified Files

```bash
# 1. Check SSH authorized_keys (keep ONLY your own keys and 'plesk-ssh-terminal')
sudo cat /var/www/vhosts/https://hairdobooking.com

# 2. Check for any files modified in the last 24 hours outside git/node_modules/.next
sudo find /var/www/vhosts/hairdobooking.com -user booking -ctime -1 \
  -not -path "*/git/*" \
  -not -path "*/node_modules/*" \
  -not -path "*/.next/*" \
  -not -path "*/storage/framework/*" -ls

# 3. Check root crontab to ensure privilege escalation did not occur
sudo crontab -l
```

---

## Phase 5: Patch & Rebuild Next.js (Run as `booking` User)

Never run `npm install` or `npm run build` as `sysadmin` or `root`, or Plesk/Passenger will fail with permission errors.

### 1. Update Your Local Git Repository First
On your local machine, update `package.json` and `package-lock.json`, test the build, and push to Git:
```bash
npm install next@latest react@latest react-dom@latest
npm install -D eslint-config-next@latest
npm run build
git add package.json package-lock.json
git commit -m "Security: upgrade Next.js and React to patched versions"
git push
```

### 2. Deploy & Build on the Server as `booking`
```bash
# Switch to the Plesk domain user
sudo su - booking -s /bin/bash
cd /var/www/vhosts/https://hairdobooking.com

# Load Plesk's Node.js 26 binary
export PATH=/opt/plesk/node/26/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
which node && node -v

# Install updated dependencies and verify zero RCE vulnerabilities remain
npm install
npm list next react react-dom
npm audit

# Rebuild Next.js and trigger Phusion Passenger reload
npm run build
touch tmp/restart.txt
truncate -s 0 logs/node.log
exit
```
Then log into **Plesk → Websites & Domains → `https://hairdobooking.com` → Node.js** and click **Restart App**.

---

## Phase 6: Post-Incident Hardening (Prevent Re-infection)

1. **Password-Protect QA/Staging Subdomains:**
   - In **Plesk → Websites & Domains → `https://hairdobooking.com` → Password-Protected Directories**, protect `/` with HTTP Basic Auth so internet-wide exploit scanners cannot reach your staging site.
2. **Rotate All Compromised Credentials (via Plesk UI):**
   - **Database Password:** Change in **Plesk → Databases → User Management**, then update `DB_PASSWORD` in Laravel's `.env`.
   - **Laravel `APP_KEY`:** Run `php artisan key:generate` inside `https://hairdobooking.com` as `booking`.
   - **API / SMTP / Stripe Keys:** Regenerate any secrets stored in `.env` files.
   - **Plesk Hosting Password:** Update in **Plesk → Websites & Domains → Hosting & DNS → Hosting**.

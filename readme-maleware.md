# Incident Response & Security Runbook: Next.js / Plesk (`hairdobooking.com`)

## Why This Happened (Root Cause)
Unpatched versions of **Next.js (`16.0.0`)** and **React (`19.2.0`)** contain critical unauthenticated Remote Code Execution (RCE) flaws in React Server Components (`CVE-2025-55182` / `CVE-2025-66478` and 2026 advisories). Automated bots scan public Next.js domains and inject a payload via a single HTTP POST request—even on QA/staging subdomains—without needing credentials.

> **Golden Rule:** Never redeploy an unpatched `package.json` from Git. Always keep `next >= 16.5.1` and `react >= 19.3.1` committed to your repository.

---

## Quick Server Health Check (Run Anytime as `sysadmin`)

Copy and paste this entire block into SSH as `sysadmin` to verify zero active malware, fileless payloads, hidden directories, or persistence hooks exist:

```bash
echo "=== 1. ACTIVE PROCESSES FOR 'booking' ==="
ps -u booking -f

echo -e "\n=== 2. CHECK FOR FILELESS (memfd) OR DISGUISED BINARIES ==="
sudo ls -la /proc/*/exe 2>/dev/null | grep -E "memfd|\.kworkerd|\.guard|\.2f3a9c1e|/dev/shm|/tmp" || echo "CLEAN: No fileless or temp binaries running."

echo -e "\n=== 3. CHECK FOR HIDDEN MALWARE FILES ON DISK ==="
sudo find /var/www/vhosts/hairdobooking.com /var/tmp /tmp /dev/shm \
  -maxdepth 4 \( -name ".kworkerd" -o -name ".guard" -o -name ".2f3a9c1e" -o -name ".redis-server.pid" \) 2>/dev/null

echo -e "\n=== 4. CHECK CRONTAB & .PROFILE ==="
sudo crontab -u booking -l
echo "--- .profile contents ---"
sudo cat /var/www/vhosts/https://hairdobooking.com

echo -e "\n=== 5. CHECK SUSPICIOUS NETWORK SOCKETS ==="
sudo ss -tunap | grep -E "tor|redis|kworker|xmrig" || echo "CLEAN: No suspicious network sockets found."

echo -e "\n=== 6. CHECK CPU & MEMORY HEALTH ==="
top -b -n 1 | head -n 12
```

### Expected "All-Clear" Output
- **Section 1:** Only shows legitimate Laravel workers (`artisan queue:work`, `artisan reverb:start`), `Passenger NodeApp`, `systemd`, and your `sshd`/`bash` session.
- **Section 2:** Prints `CLEAN: No fileless or temp binaries running.`
- **Section 3:** Returns empty (no hidden malware paths).
- **Section 4:** Crontab only shows `#@desc: Extension laravel` + `artisan schedule:run` (no `@reboot`), and `.profile` only contains `# ~/.profile`.
- **Section 5:** Prints `CLEAN: No suspicious network sockets found.`
- **Section 6:** CPU idle (`id`) is ~95–99% and no single process is hogging gigabytes of RAM.

---

## Emergency Cleanup Runbook (If Re-infected)

### Phase 1: Confirm & Inspect
```bash
ps -u booking -f
top -u booking
sudo ls -la /proc/<PID1>/exe /proc/<PID2>/exe /proc/<PID3>/exe
```
**Malware Indicators:**
- `redis-server` owned by `booking` linked to `/memfd:kworkerd (deleted)` (cryptominer)
- `tor` owned by `booking` linked to `/var/tmp/.kworkerd/.d/tor` (C2 backdoor)
- `kworker/u16:2` (without square brackets `[ ]`) owned by `booking` linked to `/dev/shm/.guard` (watchdog)

### Phase 2: Eradicate Persistence & Malware Files (Run as `sysadmin`)
> **Important:** Delete files on disk and clean persistence hooks **before** killing processes, otherwise `.guard` immediately respawns them.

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

### Phase 3: Terminate Malware & Restart Services (Run as `sysadmin`)
```bash
sudo pkill -9 -u booking
sudo systemctl restart apache2
ps -u booking -f
```

### Phase 4: Audit for Leftover Backdoors or Modified Files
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

### Phase 5: Patch & Rebuild Next.js (Run as `booking` User)
> Never run `npm install` or `npm run build` as `sysadmin` or `root`, or Plesk/Passenger will fail with permission errors.

1. **Update Locally & Push to Git:**
   ```bash
   npm install next@latest react@latest react-dom@latest
   npm install -D eslint-config-next@latest
   npm run build
   git add package.json package-lock.json
   git commit -m "Security: upgrade Next.js and React to patched versions"
   git push
   ```

2. **Deploy & Build on the Server as `booking`:**
   ```bash
   sudo su - booking -s /bin/bash
   cd /var/www/vhosts/https://hairdobooking.com
   export PATH=/opt/plesk/node/26/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

   npm install
   npm list next react react-dom
   npm audit
   npm run build
   touch tmp/restart.txt
   truncate -s 0 logs/node.log
   exit
   ```
   Then open **Plesk → Websites & Domains → `https://hairdobooking.com` → Node.js** and click **Restart App**.

---

## 24/7 Root Security Watchdog Setup

A root-owned watchdog script (`/usr/local/sbin/booking-security-watch.sh`) runs every 2 minutes via `/etc/cron.d/booking-security-watch` and emails `bekim.fetahu@gmail.com` via `/usr/sbin/sendmail` if `.profile`, `crontab`, `.ssh/authorized_keys`, hidden malware paths, or suspicious processes (`tor`, `redis-server`, `kworker`, `xmrig`, `memfd`) are detected.

### Reinstall / Verify Watchdog Script (Run as `sysadmin`)
```bash
sudo tee /usr/local/sbin/booking-security-watch.sh > /dev/null << 'EOF'
#!/bin/bash

ALERT_EMAIL="bekim.fetahu@gmail.com"
HOSTNAME=$(hostname -f)
STATE_DIR="/var/lib/booking-watch"
mkdir -p "$STATE_DIR"

PROFILE_FILE="/var/www/vhosts/https://hairdobooking.com"
CRON_FILE="/var/spool/cron/crontabs/booking"
SSH_KEYS="/var/www/vhosts/https://hairdobooking.com"

ALERTS=""

# 1. Check for suspicious processes under 'booking'
SUSPICIOUS_PROCS=$(ps -u booking -o pid,comm,args --no-headers | grep -E "tor|kworker|redis-server|xmrig|memfd|\.guard|\.2f3a9c1e" | grep -v grep)
if [ -n "$SUSPICIOUS_PROCS" ]; then
    ALERTS+="[!] Suspicious processes running under user 'booking':\n$SUSPICIOUS_PROCS\n\n"
fi

# 2. Check for known hidden malware directories on disk or in PrivateTmp
HIDDEN_PATHS=$(find /var/www/vhosts/hairdobooking.com /var/tmp /tmp /dev/shm \
    -maxdepth 4 \( -name ".kworkerd" -o -name ".guard" -o -name ".2f3a9c1e" -o -name ".redis-server.pid" \) 2>/dev/null)
if [ -n "$HIDDEN_PATHS" ]; then
    ALERTS+="[!] Malicious files/directories detected:\n$HIDDEN_PATHS\n\n"
fi

# 3. Monitor .profile SHA-256 hash changes
if [ -f "$PROFILE_FILE" ]; then
    CURR_PROFILE_HASH=$(sha256sum "$PROFILE_FILE" | awk '{print $1}')
    if [ ! -f "$STATE_DIR/profile.sha256" ]; then
        echo "$CURR_PROFILE_HASH" > "$STATE_DIR/profile.sha256"
    else
        PREV_PROFILE_HASH=$(cat "$STATE_DIR/profile.sha256")
        if [ "$CURR_PROFILE_HASH" != "$PREV_PROFILE_HASH" ]; then
            ALERTS+="[!] $PROFILE_FILE was modified!\nCurrent contents:\n$(cat "$PROFILE_FILE")\n\n"
            echo "$CURR_PROFILE_HASH" > "$STATE_DIR/profile.sha256"
        fi
    fi
fi

# 4. Monitor booking crontab SHA-256 hash changes
if [ -f "$CRON_FILE" ]; then
    CURR_CRON_HASH=$(sha256sum "$CRON_FILE" | awk '{print $1}')
    if [ ! -f "$STATE_DIR/cron.sha256" ]; then
        echo "$CURR_CRON_HASH" > "$STATE_DIR/cron.sha256"
    else
        PREV_CRON_HASH=$(cat "$STATE_DIR/cron.sha256")
        if [ "$CURR_CRON_HASH" != "$PREV_CRON_HASH" ]; then
            ALERTS+="[!] Crontab for 'booking' was modified!\nCurrent contents:\n$(cat "$CRON_FILE")\n\n"
            echo "$CURR_CRON_HASH" > "$STATE_DIR/cron.sha256"
        fi
    fi
fi

# 5. Monitor SSH authorized_keys SHA-256 hash changes
if [ -f "$SSH_KEYS" ]; then
    CURR_SSH_HASH=$(sha256sum "$SSH_KEYS" | awk '{print $1}')
    if [ ! -f "$STATE_DIR/ssh.sha256" ]; then
        echo "$CURR_SSH_HASH" > "$STATE_DIR/ssh.sha256"
    else
        PREV_SSH_HASH=$(cat "$STATE_DIR/ssh.sha256")
        if [ "$CURR_SSH_HASH" != "$PREV_SSH_HASH" ]; then
            ALERTS+="[!] $SSH_KEYS was modified!\nCurrent contents:\n$(cat "$SSH_KEYS")\n\n"
            echo "$CURR_SSH_HASH" > "$STATE_DIR/ssh.sha256"
        fi
    fi
fi

# Send email alert via Plesk's sendmail if any check triggered
if [ -n "$ALERTS" ]; then
    SUBJECT="[SECURITY ALERT] Compromise indicator detected on $HOSTNAME"
    {
        echo "To: $ALERT_EMAIL"
        echo "From: root@$HOSTNAME"
        echo "Subject: $SUBJECT"
        echo ""
        echo -e "Security Watchdog Alert on $HOSTNAME at $(date -u)\n\n$ALERTS"
    } | /usr/sbin/sendmail -t
    logger -t booking-security-watch "SECURITY ALERT triggered for user booking"
fi
EOF

sudo chmod 700 /usr/local/sbin/booking-security-watch.sh
sudo chown root:root /usr/local/sbin/booking-security-watch.sh
echo "*/2 * * * * root /usr/local/sbin/booking-security-watch.sh" | sudo tee /etc/cron.d/booking-security-watch > /dev/null
sudo chmod 644 /etc/cron.d/booking-security-watch
sudo /usr/local/sbin/booking-security-watch.sh
```

---

## Ongoing Hardening Checklist

# Setup Android Obsidian with GitHub Sync

**Vault:** `second_brain`  
**GitHub Repo:** https://github.com/trdunsworth/second_brain  
**Target Device:** Android phone

---

## Prerequisites

- [x] GitHub account (you have this) ✅ 2026-11-30
- [ ] GitHub Personal Access Token (PAT) with `repo` scope
- [x] Obsidian installed on Android (from Play Store or F-Droid) ✅ 2026-11-30
- [ ] Termux installed on Android (from F-Droid **only** - Play Store version is outdated)
- [ ] Termux:API installed (from F-Droid)
- [ ] SSH key pair generated (or use HTTPS with PAT)

---

## Option A: Using Working Copy (iOS) / Termux + Git (Android) — *Recommended for full Git control*

### 1. Generate SSH Key on Android (Termux)

```bash
# In Termux:
pkg install git openssh
ssh-keygen -t ed25519 -C "android-obsidian-$(date +%Y%m%d)"
# Press Enter for defaults, optional passphrase
cat ~/.ssh/id_ed25519.pub
```

### 2. Add SSH Key to GitHub

1. Copy the public key output (`cat ~/.ssh/id_ed25519.pub`)
2. Go to **GitHub → Settings → SSH and GPG keys → New SSH key**
3. Paste key, give it a name like "Android Obsidian"
4. Save

### 3. Clone the Vault in Termux

```bash
# In Termux:
cd ~/storage/shared  # This is your shared storage
git clone git@github.com:trdunsworth/second_brain.git
# Or if using HTTPS with PAT:
# git clone https://<YOUR_PAT>@github.com/trdunsworth/second_brain.git
```

### 4. Open Vault in Obsidian Android

1. Open Obsidian app
2. Tap **"Open folder as vault"**
3. Navigate to: `Internal Storage / second_brain` (or wherever you cloned)
4. Select it → **"Open"**

### 5. Set Up Auto-Sync (Termux + Tasker/Termux:Boot)

Create a sync script:

```bash
# In Termux:
cat > ~/sync_vault.sh << 'EOF'
#!/bin/bash
cd ~/storage/shared/second_brain
git pull --rebase
git add .
git commit -m "Auto-sync from Android: $(date '+%Y-%m-%d %H:%M')"
git push
EOF
chmod +x ~/sync_vault.sh
```

**Option 5a: Manual sync** — Run `~/sync_vault.sh` in Termux whenever you want to sync.

**Option 5b: Auto-sync with Termux:Boot** (runs on boot)
```bash
mkdir -p ~/.termux/boot
echo "~/sync_vault.sh" > ~/.termux/boot/sync_vault
chmod +x ~/.termux/boot/sync_vault
```

**Option 5c: Auto-sync with Tasker** (more flexible)
- Install Tasker + Termux:Tasker plugin
- Create task: `Termux:Tasker` → Command: `~/sync_vault.sh`
- Profile: Time-based (e.g., every 30 min) or WiFi-connected

---

## Option B: Using Obsidian Git Plugin (Community Plugin) — *Easier, no Termux needed*

### 1. Enable Community Plugins in Obsidian Android

1. Settings → **Community plugins** → Turn on
2. Browse → Search **"Obsidian Git"** → Install → Enable

### 2. Configure Obsidian Git

Settings → **Obsidian Git** → Configure:

| Setting | Value |
|---------|-------|
| **Auto pull on startup** | ✅ On |
| **Auto push on change** | ✅ On |
| **Commit message template** | `Mobile: {{date}} {{time}}` |
| **Pull rebase** | ✅ On |
| **Git executable path** | (leave blank — uses bundled git) |

### 3. Authenticate

**HTTPS with PAT (easiest on Android):**

1. Create PAT: GitHub → Settings → Developer settings → Personal access tokens → **Generate new token (classic)**
2. Scopes: ✅ `repo` (full control of private repos)
3. Copy token
4. In Obsidian Git settings → **"Remote URL"** → change to:
   ```
   https://YOUR_PAT@github.com/trdunsworth/second_brain.git
   ```
   (Replace `YOUR_PAT` with the actual token)

**SSH (more secure, needs Termux for key gen):**
- Generate key in Termux (see Option A step 1)
- Add to GitHub
- Remote URL: `git@github.com:trdunsworth/second_brain.git`
- Note: Obsidian Git on Android may have issues with SSH agent

### 4. Initialize

- Command palette → **"Obsidian Git: Initialize repository"** (if not already)
- Or it auto-detects existing `.git` folder

---

## Option C: Using Syncthing (No Git, direct device-to-device sync)

If you have a desktop running 24/7:

1. Install **Syncthing** on desktop and Android (Play Store / F-Droid)
2. On desktop: Add folder `second_brain` → Share with Android device ID
3. On Android: Accept share → Set folder path to `Internal Storage/second_brain`
4. Open that folder in Obsidian Android

**Pros:** No Git conflicts, instant sync, works offline
**Cons:** No version history, needs a device always online

---

## Recommended Setup for You

Given you're already using GitHub + likely have desktop Obsidian:

| Approach | Best For |
|----------|----------|
| **Option B (Obsidian Git plugin + HTTPS/PAT)** | Simplest, works entirely within Obsidian, no Termux needed |
| **Option A (Termux + Git)** | Full Git control, works with SSH, scriptable |
| **Option C (Syncthing)** | If you want zero Git friction and have always-on desktop |

**My recommendation: Option B** — You're already using the `obsidian-git` plugin (it's in your community-plugins.json). Just configure it on Android with your PAT.

---

## Step-by-Step Quick Start (Option B)

1. **On desktop:** Create GitHub PAT with `repo` scope → copy it
2. **On Android:** Install Obsidian (Play Store)
3. **On Android:** Open Obsidian → Settings → Community plugins → On
4. **On Android:** Install "Obsidian Git" plugin → Enable
5. **On Android:** Settings → Obsidian Git → Remote URL:
   ```
   https://YOUR_PAT_HERE@github.com/trdunsworth/second_brain.git
   ```
6. **On Android:** Settings → Obsidian Git → ✅ Auto pull on startup, ✅ Auto push on change
7. **On Android:** Command palette → "Open vault" → "Open folder as vault" → Navigate to where you want the vault → **Create new folder `second_brain`** → Open
8. **On Android:** Command palette → "Obsidian Git: Clone repository" → Enter the same URL → Wait for clone
9. **Done!** Your vault is now on Android and synced.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Permission denied" on push | Check PAT has `repo` scope, not expired |
| Merge conflicts | Obsidian Git shows conflict markers; resolve in editor |
| Slow sync | Large vault? Exclude `.obsidian/plugins/*/node_modules` in `.gitignore` |
| SSH key not working | Obsidian Git on Android uses bundled git; HTTPS+PAT is more reliable |
| Vault not found | Ensure you opened the *folder containing* `.obsidian`, not a subfolder |

---

## Security Notes

- **Never commit your PAT** to the repo
- Store PAT in Android's secure clipboard or a password manager (Bitwarden, 1Password)
- Consider a dedicated PAT for mobile with expiration date
- If phone is lost: **GitHub → Settings → Applications → Revoke the PAT**

---

## Files to Verify Sync Works

After setup, these should appear on both devices:
- [ ] `.obsidian/community-plugins.json` (shows your plugin list)
- [ ] `Templates/scripts/daily_journal_template.md` (your daily template)
- [ ] `Scripts/almanac.js` (your almanac script)
- [ ] Daily notes in root or `journal/` folder

---

*Created: 2026-11-29*  
*Vault: second_brain*  
*Repo: https://github.com/trdunsworth/second_brain*
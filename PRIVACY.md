# Privacy Policy — Kanso

**App Name:** Kanso (`io.kanso.focus`)  
**Website & Download Page:** [https://kanso.amansinghal.life](https://kanso.amansinghal.life)  
**Privacy Policy URL:** [https://kanso.amansinghal.life/#privacy](https://kanso.amansinghal.life/#privacy)  
**License:** Apache License, Version 2.0  
**Effective Date:** December 13, 2026  

Kanso is built on a strict **local-first, zero-tracking** architecture. Focus timers, app and short-form video blocking, screen-time insights, schedules, Strict Mode locks, custom themes, and procedural focus audio run **100% on your device** with **zero accounts required, zero ads, and zero third-party analytics or data brokerage**.

---

## 1. Summary — Zero Data Collection, Zero Ads, Zero Trackers

| Category | Kanso Policy |
|---|---|
| **Personal Data Collected** | **None.** No name, email, phone number, or sign-up is required to use Kanso. |
| **Data Shared with Third Parties** | **None.** We never sell, rent, or transfer your usage stats, app list, or screen state. |
| **Third-Party Ad / Analytics SDKs** | **None.** Zero AdMob, zero Meta SDK, zero Firebase Analytics, zero Crashlytics, zero advertising ID (`AD_ID`). |
| **Core Processing Location** | **100% On-Device** (local Android SQLite / Room & DataStore). |

---

## 2. Sensitive Android Permissions & Prominent Disclosures

Kanso requests sensitive system permissions **only** when you choose to activate the corresponding feature, and presents an explicit in-app Prominent Disclosure dialog before redirecting you to Android System Settings.

### 2.1 Accessibility Service (`AccessibilityService`)

- **Declaration:** Kanso declares `android:isAccessibilityTool="false"` because it is a digital wellbeing and focus productivity tool, not a disability assistive tool.
- **Why Kanso requests Accessibility Service:**
  1. Detect locally when you open a blocked app, distracting browser URL, or short-form video feed (such as YouTube Shorts, Instagram Reels, TikTok, Snapchat Spotlight, or Facebook Reels).
  2. Show your Mindful Pause (Focus Guard) shield or return you safely out of distracting feeds while preserving utility surfaces such as DMs or educational lectures.
  3. Protect an active Strict Mode lock from accidental bypass in System Settings.
- **Privacy Guarantee:**
  - All detection happens **100% locally on your device** and is dynamically scoped to configured packages.
  - Kanso **NEVER** reads passwords, private messages, emails, banking inputs, or keystrokes.
  - Kanso **NEVER** collects, stores, or transmits screen content, accessibility trees, or app-usage logs off your device.
  - You can disable Accessibility Service anytime in Android System Settings (except while a time-bounded Strict Mode lock that you started is active).

### 2.2 Usage Access (`PACKAGE_USAGE_STATS`) & Installed App List (`QUERY_ALL_PACKAGES`)

- **Why Kanso requests Usage Access & App List Visibility:**
  - To calculate daily and weekly screen time, device pickups, productive vs. distracting app balance, and per-app daily limits locally using Android's `UsageStatsManager.queryEvents()` archived into on-device SQLite (Room) storage.
  - To display your launchable installed apps inside Kanso's local app picker so you can select which apps to limit, categorize, or block.
- **Privacy Guarantee:**
  - Your installed app list and usage history **never leave your device**, are never sent to external servers, and are never shared with third parties or used for advertising.
  - App categorization uses an on-device offline dictionary and Android's local `ApplicationInfo.category` API — Kanso never scrapes or queries remote servers with your installed package list.

### 2.3 Optional Local `VpnService` (On-Device DNS Website & Adult Content Shield)

If you enable Kanso's optional local DNS Website & Adult Content Blocker:

- **How it works:** Kanso creates a **strictly local Android VPN tunnel** (`VpnService`) on your device to inspect DNS domain queries (port 53) solely to block adult websites and distraction domains you select (backed by permissive MIT `StevenBlack` distraction categories or user-chosen filter lists).
- **Zero external VPN servers:** Network traffic is **never** routed through a remote Kanso VPN server, logged, or inspected beyond local domain matching. Non-blocked queries resolve directly via standard DNS.
- **Zero ad-blocking:** In full compliance with Google Play's `VpnService` policy, Kanso strictly filters user-selected adult and distraction domains and **never blocks third-party app advertisements** or interferes with app monetization.
- **Single-VPN limit:** Android allows only one active VPN at a time. If you already use another VPN (such as WireGuard or Tailscale), you can use Kanso's VPN-compatible browser URL-bar Web Guard instead.

### 2.4 Other Purpose-Bound Permissions

| Permission | Purpose | Scope & Control |
|---|---|---|
| `SYSTEM_ALERT_WINDOW` (Display over other apps) | Renders the instant Mindful Pause / Strict Mode overlay (`<50 ms`) over distracting apps. | Optional; falls back cleanly to a standard blocking screen if declined or on Android Go. |
| `ACCESS_NOTIFICATION_POLICY` | Enables optional Auto-DND during active focus sessions. | Restores your exact prior interruption filter when the focus session ends. |
| `POST_NOTIFICATIONS` & `SCHEDULE_EXACT_ALARM` | Delivers lock-screen countdown notifications and triggers scheduled study/bedtime blocks accurately. | On-device only. |
| `FOREGROUND_SERVICE_SPECIAL_USE` & `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | Keeps active Focus Timers, blocking schedules, and procedural/ambient focus audio running reliably. | Active only when a timer, schedule, or focus soundscape is running. |

### 2.5 Direct APK (`direct` Flavor) Exclusive Permissions

The Google Play (`play`) build **omits** the three permissions below to comply with Google Play policy. They exist **only** in the optional GitHub `direct` APK flavor when explicitly enabled by the user:

- `DeviceAdminReceiver` *(Opt-in Anti-Uninstall Strict Mode)*: Prevents accidental app removal during an active Strict Mode session. Requests zero wipe-data or force-lock policies.
- `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`: Provides a 1-tap system dialog to prevent aggressive OEM task killers from stopping focus protection in the background.
- `REQUEST_INSTALL_PACKAGES`: Supports verifying and installing signed Kanso updates from official GitHub Releases after checking SHA-256 checksums and matching the installed signing certificate.

---

## 3. Optional Online Features (100% Opt-In)

You never need an internet connection to use Kanso's timers, blockers, screen-time insights, themes, or on-device DSP soundscapes. If you explicitly opt in to optional connected features:

- **Multiplayer Silent Study Rooms (Opt-In):** Joining a Study Room lazily generates an anonymous on-device cryptographic keypair (no email, phone number, or real name required). Only your chosen display alias, current study tag/status, and verified focus session duration are shared with room peers while studying.
- **Encrypted Backup Sync (Opt-In):** Backups are compressed and encrypted **on your device** (using a key derived from your local recovery key) before upload so remote storage cannot read your block rules, streaks, or personal settings.
- **Static Ruleset / Blocklist / Update Checks (Opt-In):** Fetches static JSON selector updates, MIT-licensed domain packs, or release metadata (`SHA256SUMS.txt` / release info) without sending personal identifiers or device usage logs.

---

## 4. Data Retention, User Rights & Deletion

- **Full Local Control:** Your timers, screen-time history, schedules, and preferences reside inside your device's private app storage. You can export, reset, or delete them anytime via Kanso's **Settings → Backup & Data**, via **Android Settings → Apps → Kanso → Clear storage**, or by uninstalling the app.
- **Optional Cloud / Room Data Deletion:** If you opted into Study Rooms or encrypted backup, you can clear or revoke your anonymous identity directly from in-app settings or request removal via the contact channels below.
- **Children's Privacy:** Kanso does not knowingly collect personal information from children or adults, displays zero ads, and includes no behavioral profiling.

---

## 5. Google Play Data Safety Alignment

For Google Play Store transparency:

- **Data Collected:** None (when used offline/local-first); opt-in Study Room participants transmit only user-chosen anonymous alias + session focus duration while actively joining a room.
- **Data Shared:** None.
- **Security Practices:** Zero third-party tracking SDKs; optional backup data is end-to-end encrypted on-device before transfer; all network transport uses HTTPS/TLS.

---

## 6. Contact & Policy Updates

If you have questions about this Privacy Policy, permission disclosures, or data deletion:

- **Website & Download Page:** [https://kanso.amansinghal.life](https://kanso.amansinghal.life)
- **Hosted Privacy Policy:** [https://kanso.amansinghal.life/#privacy](https://kanso.amansinghal.life/#privacy)
- **Developer Contact:** Use the support/privacy contact email published on Kanso's official Google Play Store listing.
- **Open-Source Repository:** Open an issue or discussion in the official Kanso GitHub repository (`https://github.com/TROCK3338/kanso-site`).

Material changes to this policy will be published in this `PRIVACY.md` file and at [https://kanso.amansinghal.life/#privacy](https://kanso.amansinghal.life/#privacy) with an updated Effective Date and reflected in Kanso's release notes.

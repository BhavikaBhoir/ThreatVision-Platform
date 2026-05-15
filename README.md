# 🛡️ ThreatVision Platform

![Python](https://img.shields.io/badge/Python-3.10+-blue?style=for-the-badge&logo=python)
![Flask](https://img.shields.io/badge/Flask-3.0-black?style=for-the-badge&logo=flask)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow?style=for-the-badge&logo=javascript)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4-ff6384?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

> A Cyber Threat Intelligence Dashboard for real-time security monitoring, vulnerability tracking, and IOC analysis — built as a minor project.

---

## 👨‍💻 Developed By

| Name | GitHub |
|------|--------|
| **Bhavika Bhoir** | [@BhavikaBhoir](https://github.com/BhavikaBhoir)
| **Samyak Jadhav** | [@SamyakJadhav](https://github.com/samyaksantoshjadhav-oss)
---

## 📌 About The Project

**ThreatVision Platform** is a cybersecurity threat intelligence dashboard that simulates a real-world SOC (Security Operations Center) environment. It allows security analysts to monitor threats, investigate suspicious IPs and domains, track the latest CVEs, and generate threat intelligence reports.

This project was built as a **minor project** to demonstrate skills in:
- Threat Intelligence & Cyber Analytics
- Security Dashboard Development
- IOC (Indicators of Compromise) Analysis
- Real-world SOC workflows

---

## ✨ Features

### 📊 Threat Dashboard
- Real-time threat statistics (Critical, High, Medium, Low)
- Threat detection trend chart (42-day history)
- Threat type breakdown (Ransomware, APT, Phishing, Malware, DDoS)
- Severity history bar chart

### 🔓 CVE Feed
- Latest Common Vulnerabilities and Exposures
- Filter by severity (Critical / High / Medium / Low)
- CVSS score with visual progress bar
- Search by CVE ID, vendor, or description

### 🌐 IP Reputation Checker
- Check if an IP is malicious, suspicious, or clean
- Abuse confidence score with visual meter
- Country, ISP, total reports, threat tags
- Powered by **AbuseIPDB API** (demo mode without key)

### 🔎 Domain Reputation Checker
- Analyze any domain for phishing, malware, spam
- Engine-by-engine breakdown with doughnut chart
- Threat categories and reputation score
- Powered by **VirusTotal API** (demo mode without key)

### 📡 IOC Feed
- Live Indicators of Compromise (IPs, Domains, Hashes, URLs)
- Filter by IOC type
- Confidence score, threat tags, and date
- Search across all IOC fields

### 📋 Report Generation
- Generate Full / Executive / CVE / IOC reports
- Download as JSON or TXT
- Includes recommendations for SOC teams

### 🔐 Secure Login Panel
- Session-based authentication
- Role-based access (Administrator / SOC Analyst)
- Animated cyberpunk-style login page

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python Flask |
| Frontend | HTML5, CSS3, JavaScript (ES6) |
| Charts | Chart.js 4.4 |
| APIs | VirusTotal, AbuseIPDB |
| Auth | Flask Sessions |
| Styling | Custom Dark Cybersecurity Theme |

---

## 📁 Project Structure
```ThreatVision/
ThreatVision/
├── app.py                        ← Flask backend (routes + APIs)
├── requirements.txt
├── static/
│   ├── css/
│   │   ├── style.css             ← Main dark theme
│   │   └── login.css             ← Login page styles
│   └── js/
│       ├── main.js               ← Shared utilities
│       ├── dashboard.js          ← Dashboard charts
│       ├── cve_feed.js           ← CVE filter & search
│       ├── ip_checker.js         ← IP scan logic
│       ├── domain_checker.js     ← Domain analysis logic
│       ├── ioc_feed.js           ← IOC table logic
│       └── reports.js            ← Report generation
└── templates/
    ├── base.html                 ← Sidebar + topbar layout
    ├── login.html                ← Login page
    ├── dashboard.html            ← Main dashboard
    ├── cve_feed.html             ← CVE feed page
    ├── ip_checker.html           ← IP checker page
    ├── domain_checker.html       ← Domain checker page
    ├── ioc_feed.html             ← IOC feed page
    └── reports.html              ← Reports page
```
## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/BhavikaBhoir/ThreatVision-Platform.git
cd ThreatVision-Platform
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the application
```bash
python app.py
```

### 4. Open in browser
http://localhost:5000

---

## 🔑 Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Administrator | `admin` | `admin123` |
| SOC Analyst | `analyst` | `analyst123` |

---

## 🔌 API Keys (Optional)

The app runs in **demo mode** by default with realistic mock data.  
To enable live threat lookups, add your free API keys in `app.py`:

```python
VIRUSTOTAL_API_KEY = "your_virustotal_key"   # virustotal.com → free 500 req/day
ABUSEIPDB_API_KEY  = "your_abuseipdb_key"    # abuseipdb.com → free 1000 req/day
```

---

## 🧪 How to Test

| Page | Test Action |
|------|------------|
| Dashboard | Charts and stats auto-load |
| CVE Feed | Use filter pills and search bar |
| IP Checker | Click quick-test IPs like `185.220.101.45` |
| Domain Checker | Click quick-test domains like `malware-cdn.ru` |
| IOC Feed | Filter by IP / Domain / Hash / URL |
| Reports | Click ⚡ Generate → Download JSON or TXT |

---

## 📸 Pages Overview

- 🏠 **Dashboard** — Threat stats, charts, quick actions
- 🔓 **CVE Feed** — Filterable vulnerability table
- 🌐 **IP Checker** — IP reputation with score meter
- 🔎 **Domain Checker** — Domain analysis with engine chart
- 📡 **IOC Feed** — Indicators of compromise table
- 📋 **Reports** — Generate and download threat reports

---

## 📄 License

This project is licensed under the **MIT License** — free to use for educational and portfolio purposes.

---

## 🙏 Acknowledgements

- [VirusTotal](https://www.virustotal.com) — Domain & file reputation API
- [AbuseIPDB](https://www.abuseipdb.com) — IP reputation API
- [Chart.js](https://www.chartjs.org) — Beautiful charts
- [Flask](https://flask.palletsprojects.com) — Lightweight Python web framework

---

<p align="center">Made with ❤️ by <b>Bhavika Bhoir</b> & <b>Samyak Jadhav</b></p

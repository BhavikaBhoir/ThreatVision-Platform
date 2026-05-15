from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import requests
import json
import os
import random
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__)
app.secret_key = "threatvision_secret_key_2026"

# ── Demo credentials ──────────────────────────────────────────────────────────
USERS = {
    "admin": {"password": "admin123", "role": "Administrator", "name": "Alex Morgan"},
    "analyst": {"password": "analyst123", "role": "SOC Analyst", "name": "Jordan Lee"},
}

# ── API keys (replace with real keys) ────────────────────────────────────────
VIRUSTOTAL_API_KEY = "your_actual_virustotal_key_here"
ABUSEIPDB_API_KEY  = "your_actual_abuseipdb_key_here"

# ── Auth decorator ────────────────────────────────────────────────────────────
def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if "user" not in session:
            return redirect(url_for("login"))
        return f(*args, **kwargs)
    return decorated

# ── Mock data helpers ─────────────────────────────────────────────────────────
def mock_cves():
    cves = [
        {"id":"CVE-2026-1234","desc":"Apache HTTP Server Remote Code Execution","severity":"CRITICAL","cvss":9.8,"date":"2026-05-10","vendor":"Apache","product":"HTTP Server","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-2091","desc":"Windows NTLM Privilege Escalation","severity":"HIGH","cvss":8.1,"date":"2026-05-09","vendor":"Microsoft","product":"Windows 11","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-3312","desc":"OpenSSL Buffer Overflow Vulnerability","severity":"CRITICAL","cvss":9.1,"date":"2026-05-08","vendor":"OpenSSL","product":"OpenSSL 3.x","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-4455","desc":"Linux Kernel Use-After-Free","severity":"HIGH","cvss":7.8,"date":"2026-05-07","vendor":"Linux","product":"Kernel 6.8","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-5678","desc":"Cisco IOS XE Authentication Bypass","severity":"CRITICAL","cvss":9.9,"date":"2026-05-06","vendor":"Cisco","product":"IOS XE","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-6001","desc":"PHP Session Fixation Attack","severity":"MEDIUM","cvss":5.4,"date":"2026-05-05","vendor":"PHP","product":"PHP 8.3","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-7112","desc":"Chrome V8 Type Confusion RCE","severity":"CRITICAL","cvss":9.6,"date":"2026-05-04","vendor":"Google","product":"Chrome 125","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-8234","desc":"WordPress Plugin SQL Injection","severity":"HIGH","cvss":8.8,"date":"2026-05-03","vendor":"WordPress","product":"WooCommerce","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-9011","desc":"VMware ESXi Heap Overflow","severity":"CRITICAL","cvss":9.3,"date":"2026-05-02","vendor":"VMware","product":"ESXi 8.0","references":["https://nvd.nist.gov"]},
        {"id":"CVE-2026-9999","desc":"Fortinet FortiGate Path Traversal","severity":"HIGH","cvss":7.5,"date":"2026-05-01","vendor":"Fortinet","product":"FortiGate","references":["https://nvd.nist.gov"]},
    ]
    return cves

def mock_iocs():
    iocs = [
        {"type":"IP","value":"185.220.101.45","threat":"C2 Server","confidence":95,"tags":["APT29","Emotet"],"date":"2026-05-13"},
        {"type":"Domain","value":"malware-cdn.ru","threat":"Malware Distribution","confidence":98,"tags":["Ransomware"],"date":"2026-05-13"},
        {"type":"Hash","value":"a3f5b2c1d4e6f7890abc1234def56789","threat":"Trojan Dropper","confidence":99,"tags":["Cobalt Strike"],"date":"2026-05-12"},
        {"type":"URL","value":"http://phish-bank.xyz/login","threat":"Phishing","confidence":97,"tags":["BEC","Banking"],"date":"2026-05-12"},
        {"type":"IP","value":"91.108.4.203","threat":"Botnet Node","confidence":88,"tags":["Mirai"],"date":"2026-05-11"},
        {"type":"Domain","value":"update-flash-player.com","threat":"Drive-by Download","confidence":92,"tags":["Exploit Kit"],"date":"2026-05-11"},
        {"type":"Hash","value":"deadbeef12345678cafebabe90abcdef","threat":"Ransomware Payload","confidence":100,"tags":["LockBit","Ransomware"],"date":"2026-05-10"},
        {"type":"URL","value":"https://cdn.evil-update.net/payload.exe","threat":"Malware Download","confidence":96,"tags":["RAT"],"date":"2026-05-10"},
        {"type":"IP","value":"45.142.212.100","threat":"Tor Exit Node / Scanner","confidence":75,"tags":["Scanner"],"date":"2026-05-09"},
        {"type":"Domain","value":"login-microsofft.com","threat":"Phishing","confidence":99,"tags":["Phishing","Microsoft"],"date":"2026-05-09"},
    ]
    return iocs

def mock_dashboard_stats():
    return {
        "total_threats": 1284,
        "critical": 43,
        "high": 219,
        "medium": 587,
        "low": 435,
        "new_cves_today": 12,
        "active_iocs": 3891,
        "blocked_ips": 10234,
        "trend": [210,195,280,310,275,320,290,340,315,280,360,390],
        "threat_types": {"Ransomware":28,"APT":15,"Phishing":35,"Malware":12,"DDoS":10},
        "severity_history": {
            "labels":["May 8","May 9","May 10","May 11","May 12","May 13","May 14"],
            "critical":[5,8,6,10,7,9,12],
            "high":[20,25,18,30,22,28,35],
            "medium":[60,55,70,65,80,75,90],
            "low":[80,70,85,90,75,80,95],
        }
    }

# ── Routes ─────────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    if "user" not in session:
        return redirect(url_for("login"))
    return redirect(url_for("dashboard"))

@app.route("/login", methods=["GET","POST"])
def login():
    if request.method == "POST":
        data = request.get_json()
        username = data.get("username","")
        password = data.get("password","")
        if username in USERS and USERS[username]["password"] == password:
            session["user"] = username
            session["role"] = USERS[username]["role"]
            session["name"] = USERS[username]["name"]
            return jsonify({"success": True})
        return jsonify({"success": False, "message": "Invalid credentials"})
    return render_template("login.html")

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

@app.route("/dashboard")
@login_required
def dashboard():
    return render_template("dashboard.html", user=session["name"], role=session["role"])

@app.route("/cve-feed")
@login_required
def cve_feed():
    return render_template("cve_feed.html", user=session["name"], role=session["role"])

@app.route("/ip-checker")
@login_required
def ip_checker():
    return render_template("ip_checker.html", user=session["name"], role=session["role"])

@app.route("/domain-checker")
@login_required
def domain_checker():
    return render_template("domain_checker.html", user=session["name"], role=session["role"])

@app.route("/ioc-feed")
@login_required
def ioc_feed():
    return render_template("ioc_feed.html", user=session["name"], role=session["role"])

@app.route("/reports")
@login_required
def reports():
    return render_template("reports.html", user=session["name"], role=session["role"])

# ── API Endpoints ──────────────────────────────────────────────────────────────
@app.route("/api/dashboard-stats")
@login_required
def api_dashboard_stats():
    return jsonify(mock_dashboard_stats())

@app.route("/api/cves")
@login_required
def api_cves():
    return jsonify(mock_cves())

@app.route("/api/iocs")
@login_required
def api_iocs():
    return jsonify(mock_iocs())

@app.route("/api/check-ip", methods=["POST"])
@login_required
def api_check_ip():
    ip = request.json.get("ip","").strip()
    if not ip:
        return jsonify({"error": "No IP provided"}), 400

    # Try real AbuseIPDB API
    if ABUSEIPDB_API_KEY != "YOUR_ABUSE_KEY":
        try:
            r = requests.get(
                "https://api.abuseipdb.com/api/v2/check",
                headers={"Key": ABUSEIPDB_API_KEY, "Accept": "application/json"},
                params={"ipAddress": ip, "maxAgeInDays": 90},
                timeout=5
            )
            d = r.json().get("data", {})
            return jsonify({
                "ip": ip, "real": True,
                "abuse_score": d.get("abuseConfidenceScore", 0),
                "country": d.get("countryCode","Unknown"),
                "isp": d.get("isp","Unknown"),
                "is_public": d.get("isPublic", True),
                "total_reports": d.get("totalReports", 0),
                "last_reported": d.get("lastReportedAt","Never"),
                "verdict": "MALICIOUS" if d.get("abuseConfidenceScore",0) > 50 else "CLEAN"
            })
        except Exception:
            pass

    # Mock fallback
    score = random.randint(0, 100)
    countries = ["RU","CN","US","DE","NL","UA","KP","IR"]
    isps = ["DigitalOcean LLC","Choopa LLC","OVH SAS","Amazon AWS","Unknown ISP"]
    return jsonify({
        "ip": ip, "real": False,
        "abuse_score": score,
        "country": random.choice(countries),
        "isp": random.choice(isps),
        "is_public": True,
        "total_reports": random.randint(0, 500),
        "last_reported": "2026-05-12T10:30:00+00:00" if score > 20 else "Never",
        "verdict": "MALICIOUS" if score > 50 else ("SUSPICIOUS" if score > 20 else "CLEAN"),
        "tags": random.sample(["Brute-Force","DDoS","SSH Attack","Port Scan","Spam","C2"],
                              random.randint(0, 3)) if score > 20 else []
    })

@app.route("/api/check-domain", methods=["POST"])
@login_required
def api_check_domain():
    domain = request.json.get("domain","").strip()
    if not domain:
        return jsonify({"error": "No domain provided"}), 400

    # Try real VirusTotal API
    if VIRUSTOTAL_API_KEY != "YOUR_VT_KEY":
        try:
            r = requests.get(
                f"https://www.virustotal.com/api/v3/domains/{domain}",
                headers={"x-apikey": VIRUSTOTAL_API_KEY},
                timeout=5
            )
            data = r.json().get("data", {}).get("attributes", {})
            stats = data.get("last_analysis_stats", {})
            mal = stats.get("malicious", 0)
            sus = stats.get("suspicious", 0)
            total = sum(stats.values()) or 1
            score = round((mal + sus) / total * 100)
            return jsonify({
                "domain": domain, "real": True,
                "malicious_engines": mal, "suspicious_engines": sus,
                "total_engines": total, "reputation_score": score,
                "categories": list(data.get("categories", {}).values())[:3],
                "verdict": "MALICIOUS" if mal > 3 else ("SUSPICIOUS" if mal > 0 or sus > 2 else "CLEAN")
            })
        except Exception:
            pass

    # Mock fallback
    sus_keywords = ["phish","malware","evil","hack","crack","free","login","update","secure"]
    is_suspicious = any(k in domain.lower() for k in sus_keywords)
    mal_engines = random.randint(5, 25) if is_suspicious else random.randint(0, 2)
    sus_engines = random.randint(2, 8) if is_suspicious else random.randint(0, 1)
    score = min(100, mal_engines * 4 + sus_engines * 2)
    cats = random.sample(["Phishing","Malware","Spam","Botnet","C2","Adult Content","Gambling"],
                          random.randint(1, 3)) if is_suspicious else ["Uncategorized"]
    return jsonify({
        "domain": domain, "real": False,
        "malicious_engines": mal_engines, "suspicious_engines": sus_engines,
        "total_engines": 72, "reputation_score": score,
        "categories": cats,
        "verdict": "MALICIOUS" if mal_engines > 3 else ("SUSPICIOUS" if mal_engines > 0 else "CLEAN")
    })

@app.route("/api/generate-report", methods=["POST"])
@login_required
def api_generate_report():
    rtype = request.json.get("type", "full")
    stats  = mock_dashboard_stats()
    cves   = mock_cves()
    iocs   = mock_iocs()
    report = {
        "id": f"RPT-{random.randint(10000,99999)}",
        "type": rtype,
        "generated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "generated_by": session["name"],
        "period": "Last 7 Days",
        "executive_summary": {
            "total_threats": stats["total_threats"],
            "critical_threats": stats["critical"],
            "new_cves": stats["new_cves_today"],
            "active_iocs": stats["active_iocs"],
        },
        "top_cves": cves[:5],
        "top_iocs": iocs[:5],
        "recommendations": [
            "Immediately patch CVE-2026-1234 (Apache RCE) — CVSS 9.8",
            "Block 185.220.101.45 at perimeter firewall",
            "Enable MFA for all privileged accounts",
            "Update threat signatures in EDR platforms",
            "Conduct phishing simulation training for employees",
        ]
    }
    return jsonify(report)

if __name__ == "__main__":
    app.run(debug=True, port=5000)

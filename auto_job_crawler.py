"""Fail-closed harvester for verified government vacancies in Employment News."""

import os
import sys
import re
import hashlib
import logging
from datetime import date, datetime, time
from zoneinfo import ZoneInfo
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("GovJobCrawler")

IST = ZoneInfo("Asia/Kolkata")
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

EMPLOYMENT_NEWS_URL = "https://employmentnews.gov.in/newemp/AllJobs.aspx?k=All"
OFFICIAL_DOMAINS = (
    "gov.in", "nic.in", "ibps.in", "sbi.co.in", "nta.ac.in", "iitr.ac.in",
)

GOVERNMENT_AUTHORITY_PATTERN = re.compile(
    r"\b(government|govt\.?|ministry|department|commission|public service|"
    r"railway|rrb|upsc|ssc|appsc|tgpsc|tspsc|public sector|power grid|"
    r"drdo|isro|ongc|iocl|bhel|ntpc|sail|gail|nhpc|rbi|ibps|state bank of india|"
    r"bank of baroda|punjab national bank|canara bank|union bank of india|"
    r"bank of india|central bank of india|indian bank|uco bank|bank of maharashtra|"
    r"national disaster management authority|national board of examinations|"
    r"sainik school|academy of administration|andaman and nicobar administration)\b|"
    r"\bm/o\b",
    re.IGNORECASE,
)

MONTHS_MAP = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
    "aug": 8, "august": 8, "sep": 9, "september": 9, "oct": 10, "october": 10,
    "nov": 11, "november": 11, "dec": 12, "december": 12
}


def parse_indian_date(date_str: str, month_first: bool = False) -> date | None:
    if not date_str or not date_str.strip():
        return None
    cleaned = date_str.strip().lower()

    # ISO YYYY-MM-DD
    iso = re.search(r"\b(\d{4})-(\d{1,2})-(\d{1,2})\b", cleaned)
    if iso:
        try:
            return date(int(iso.group(1)), int(iso.group(2)), int(iso.group(3)))
        except ValueError:
            return None

    # DD/MM/YYYY or MM/DD/YYYY, according to the source column label.
    m1 = re.search(r"(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})", cleaned)
    if m1:
        try:
            first, second, y = int(m1.group(1)), int(m1.group(2)), int(m1.group(3))
            m, d = (first, second) if month_first else (second, first)
            return datetime(y, m, d).date()
        except ValueError:
            pass

    # DD Month YYYY (e.g. 25 November 2026)
    m2 = re.search(r"(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})", cleaned)
    if m2:
        d = int(m2.group(1))
        m_name = m2.group(2).lower()
        y = int(m2.group(3))
        if m_name in MONTHS_MAP:
            try:
                return datetime(y, MONTHS_MAP[m_name], d).date()
            except ValueError:
                pass
    return None


def generate_job_id(authority: str, title: str, issued_date: date | None) -> str:
    source = "|".join([
        authority.lower().strip(),
        title.lower().strip(),
        str(issued_date or "unknown")
    ])
    return "EMP_" + hashlib.sha256(source.encode("utf-8")).hexdigest()[:16].upper()


def official_https_url(value: str | None) -> str | None:
    if not isinstance(value, str) or not value.strip():
        return None
    try:
        parsed = urlparse(value.strip())
        host = (parsed.hostname or "").lower().rstrip(".")
        allowed_host = any(host == domain or host.endswith(f".{domain}") for domain in OFFICIAL_DOMAINS)
        if (
            parsed.scheme != "https"
            or not allowed_host
            or parsed.username
            or parsed.password
            or not parsed.path
            or parsed.path == "/"
        ):
            return None
        return parsed.geturl()
    except ValueError:
        return None


def is_government_authority(authority: str) -> bool:
    return bool(GOVERNMENT_AUTHORITY_PATTERN.search(authority.strip()))


def has_source_value(value: str) -> bool:
    if not isinstance(value, str):
        return False
    normalized = value.strip().casefold()
    return normalized not in {
        "", "-", "--", "n/a", "na", "not available", "not specified",
        "organisation", "organization", "authority", "name of organisation",
        "name of organization", "post", "posts",
    } and not re.search(
        r"\b(sample|demo|placeholder|fake|guessed|test\s+(?:data|record|notification))\b",
        normalized,
    )


def get_auth_headers():
    return {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
    }


def validate_job_record(job: dict, now: datetime | None = None) -> None:
    now = now or datetime.now(IST)
    if (
        job.get("verification_status") != "verified"
        or job.get("is_government_employer") is not True
        or job.get("status") not in {"Verified Notice", "Applications Open"}
        or not has_source_value(job.get("title", ""))
        or not has_source_value(job.get("organization", ""))
        or not official_https_url(job.get("source_url"))
        or (
            job.get("official_notification_url")
            and not official_https_url(job.get("official_notification_url"))
        )
    ):
        raise ValueError(f"Refusing unverified or incomplete job record: {job.get('id', '<no id>')}")

    def parse_datetime(field: str) -> datetime:
        value = job.get(field)
        if not isinstance(value, str) or not value:
            raise ValueError(f"Missing {field} in verified job record {job.get('id', '<no id>')}")
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            raise ValueError(f"{field} must include a timezone in {job.get('id', '<no id>')}")
        return parsed.astimezone(IST)

    published_at = parse_datetime("released_at")
    closing_at = parse_datetime("closing_at")
    verified_at = parse_datetime("verified_at")
    if published_at > now or verified_at > now or closing_at <= now:
        raise ValueError(f"Refusing future or expired job record: {job.get('id', '<no id>')}")

    opening_value = job.get("application_start_date")
    opening_at = parse_datetime("application_start_date") if opening_value else None
    if opening_at and opening_at > closing_at:
        raise ValueError(f"Application opens after its deadline: {job.get('id', '<no id>')}")
    if job.get("status") == "Applications Open" and (not opening_at or opening_at > now):
        raise ValueError(f"Applications cannot be labeled open without a current opening date: {job.get('id', '<no id>')}")

    application_url = job.get("application_url")
    if application_url and (
        job.get("application_url_verified") is not True
        or not official_https_url(application_url)
    ):
        raise ValueError(f"Refusing unverified application URL: {job.get('id', '<no id>')}")


def archive_expired(session: requests.Session):
    url = f"{SUPABASE_URL}/rest/v1/rpc/archive_expired_live_job_alerts"
    headers = get_auth_headers()
    headers["Prefer"] = "return=representation"
    response = session.post(url, headers=headers, json={}, timeout=20)
    response.raise_for_status()
    result = response.json()
    archived = result[0] if isinstance(result, list) and result else result
    logger.info("Archived expired records: %s", archived)
    return archived


def sync_jobs(session: requests.Session, jobs: list[dict]):
    if not jobs:
        logger.info("No verified active notifications found; no records were inserted.")
        return 0

    unique_jobs = {}
    for job in jobs:
        validate_job_record(job)
        unique_jobs[job["id"]] = job

    url = f"{SUPABASE_URL}/rest/v1/live_job_alerts?on_conflict=id"
    headers = get_auth_headers()
    headers["Prefer"] = "resolution=merge-duplicates,return=minimal"
    response = session.post(url, headers=headers, json=list(unique_jobs.values()), timeout=30)
    response.raise_for_status()
    logger.info("Supabase upsert succeeded for %d verified records.", len(unique_jobs))
    return len(unique_jobs)


def discover_employment_news(session: requests.Session) -> list[dict]:
    logger.info("Discovering vacancies from Employment News (AllJobs)...")
    candidates = []
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    }

    try:
        r = session.get(EMPLOYMENT_NEWS_URL, headers=headers, timeout=25)
        r.raise_for_status()
        if not official_https_url(r.url):
            raise RuntimeError(f"Employment News redirected to an unapproved host: {r.url}")

        soup = BeautifulSoup(r.text, "html.parser")
        target_table = soup.find("table", attrs={"frame": "box"})
        if not target_table:
            raise RuntimeError("The official Employment News vacancy table was not found.")

        rows = target_table.find_all("tr")
        header_row = None
        issued_index = None
        authority_index = None
        title_index = None
        closing_index = None
        issued_month_first = False
        closing_month_first = False
        for row in rows:
            cells = row.find_all(["td", "th"], recursive=False)
            values = [cell.get_text(" ", strip=True).casefold() for cell in cells]
            issue = next((i for i, value in enumerate(values) if "issue" in value or "advertisement date" in value or "date of publication" in value), None)
            authority = next((i for i, value in enumerate(values) if "organization" in value or "organisation" in value), None)
            title = next((i for i, value in enumerate(values) if "post" in value or "vacancy" in value), None)
            closing = next((i for i, value in enumerate(values) if "closing" in value or "last date" in value), None)
            if issue is not None and authority is not None and title is not None and closing is not None:
                header_row = row
                issued_index, authority_index, title_index, closing_index = issue, authority, title, closing
                issued_month_first = bool(re.search(r"\bmm\s*/\s*dd\b", values[issue]))
                closing_month_first = bool(re.search(r"\bmm\s*/\s*dd\b", values[closing]))
                break
        if header_row is None:
            raise RuntimeError("The Employment News table headers do not match the expected verified-source format.")

        now = datetime.now(IST)
        seen_ids = set()

        for tr in rows:
            # Exclude nested-table rows
            if tr.find_parent("table") is not target_table:
                continue

            if tr is header_row:
                continue
            cells = tr.find_all(["td", "th"], recursive=False)
            if closing_index is None or max(issued_index, authority_index, title_index, closing_index) >= len(cells):
                continue

            values = [c.get_text(" ", strip=True) for c in cells]
            issued_raw = values[issued_index]
            authority = values[authority_index]
            title = values[title_index]
            closing_raw = values[closing_index]

            if not has_source_value(authority) or not has_source_value(title):
                continue

            issued_date = parse_indian_date(issued_raw, month_first=issued_month_first)
            closing_date = parse_indian_date(closing_raw, month_first=closing_month_first)
            if not issued_date or not closing_date or not is_government_authority(authority):
                continue

            published_at = datetime.combine(issued_date, time.min, tzinfo=IST)
            closing_at = datetime.combine(closing_date, time.max, tzinfo=IST)
            if published_at > now or closing_at <= now:
                continue

            notification_url = next(
                (
                    verified_url
                    for anchor in tr.find_all("a", href=True)
                    if (verified_url := official_https_url(urljoin(EMPLOYMENT_NEWS_URL, anchor["href"])))
                ),
                None,
            )
            source_url = official_https_url(r.url)
            if not source_url:
                raise RuntimeError(f"Employment News source URL is not an approved official URL: {r.url}")

            # Target category mapping
            auth_low = authority.lower()
            cat = "OTHER"
            preset = "UPSC"
            if any(k in auth_low for k in ["upsc", "union public service"]):
                cat = "UPSC"
            elif any(k in auth_low for k in ["railway", "rrb"]):
                cat = "RAILWAYS"
                preset = "RRB"
            elif "ssc" in auth_low:
                cat = "SSC"
                preset = "SSC"
            elif any(k in auth_low for k in ["ibps", "sbi", "rbi", "bank"]):
                cat = "BANKING"
                preset = "IBPS"
            elif any(k in auth_low for k in ["power grid", "ntpc", "bhel", "ongc", "iocl", "sail", "gail", "drdo", "isro", "hal", "bel"]):
                cat = "PSU"
                preset = "PSU_HUB"
            elif any(k in auth_low for k in ["andhra", "appsc"]):
                cat = "STATE_PSC"
                preset = "APPSC"
            elif any(k in auth_low for k in ["telangana", "tgpsc", "tspsc"]):
                cat = "STATE_PSC"
                preset = "TGPSC"

            job_id = generate_job_id(authority, title, issued_date)
            if job_id in seen_ids:
                continue
            seen_ids.add(job_id)

            candidates.append({
                "id": job_id,
                "authority": authority,
                "organization": authority,
                "title": title,
                "exam_name": title,
                "notification_number": None,
                "posts": None,
                "qualification": None,
                "application_start_date": None,
                "closing_date": closing_at.isoformat(),
                "closing_at": closing_at.isoformat(),
                "official_notification_url": notification_url,
                "application_url": None,
                "application_url_verified": False,
                "official_portal": f"{urlparse(source_url).scheme}://{urlparse(source_url).netloc}",
                "preset_target": preset,
                "category": cat,
                "released_at": published_at.isoformat(),
                "verified_at": datetime.now(IST).isoformat(),
                "content_hash": hashlib.sha256(
                    f"{authority}|{title}|{issued_date}|{closing_date}|{notification_url}".encode()
                ).hexdigest(),
                "notification_ref": None,
                "source_url": source_url,
                "source_id": "employment-news-alljobs",
                "is_government_employer": True,
                "verification_status": "verified",
                "status": "Verified Notice",
            })

    except requests.RequestException as exc:
        raise RuntimeError(f"Official Employment News source is unreachable: {exc}") from exc

    logger.info("Discovered %d verified active records from Employment News.", len(candidates))
    return candidates


def main():
    logger.info("=== STARTING RECRUITMENT INGESTION PIPELINE ===")
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        logger.critical("Supabase credentials missing in secrets. Terminating.")
        sys.exit(1)

    session = requests.Session()

    try:
        archived_count = archive_expired(session)
        all_jobs = discover_employment_news(session)
        upserted_count = sync_jobs(session, all_jobs)
        logger.info(
            "=== PIPELINE COMPLETED: %s active records upserted; %s expired records archived ===",
            upserted_count,
            archived_count,
        )
    except Exception:
        logger.exception("Recruitment ingestion failed closed; no unverified fallback data was written.")
        sys.exit(1)


if __name__ == "__main__":
    main()

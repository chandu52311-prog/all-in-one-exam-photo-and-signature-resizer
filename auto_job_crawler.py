"""Fail-closed harvester for verified government vacancies in Employment News."""

import hashlib
import json
import logging
import os
import re
import sys
from datetime import date, datetime, time
from pathlib import Path
from urllib.parse import urljoin, urlparse
from zoneinfo import ZoneInfo

import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger("GovJobCrawler")

IST = ZoneInfo("Asia/Kolkata")
EMPLOYMENT_NEWS_URL = "https://employmentnews.gov.in/newemp/AllJobs.aspx?k=All"
DATA_FEED_PATH = Path(__file__).resolve().parent / "data" / "live_job_alerts.json"
OFFICIAL_DOMAINS = (
    "gov.in",
    "nic.in",
    "ibps.in",
    "sbi.co.in",
    "nta.ac.in",
    "iitr.ac.in",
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
    "nov": 11, "november": 11, "dec": 12, "december": 12,
}


class SourceCertificateExpiredError(RuntimeError):
    """Raised when the upstream government host presents an expired TLS certificate."""


def build_session() -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=3,
        backoff_factor=1.5,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=("GET",),
        raise_on_status=False,
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    return session


def parse_indian_date(date_str: str, month_first: bool = False) -> date | None:
    if not date_str or not date_str.strip():
        return None
    cleaned = date_str.strip().lower()

    iso = re.search(r"\b(\d{4})-(\d{1,2})-(\d{1,2})\b", cleaned)
    if iso:
        try:
            return date(int(iso.group(1)), int(iso.group(2)), int(iso.group(3)))
        except ValueError:
            return None

    m1 = re.search(r"(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})", cleaned)
    if m1:
        try:
            first, second, y = int(m1.group(1)), int(m1.group(2)), int(m1.group(3))
            m, d = (first, second) if month_first else (second, first)
            return datetime(y, m, d).date()
        except ValueError:
            pass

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
        str(issued_date or "unknown"),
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


def validate_job_record(job: dict, now: datetime | None = None) -> None:
    now = now or datetime.now(IST)
    if (
        not isinstance(job.get("id"), str)
        or not job["id"].strip()
        or job.get("verification_status") != "verified"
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


def write_feed(jobs: list[dict], now: datetime | None = None) -> int:
    now = (now or datetime.now(IST)).astimezone(IST)
    active_jobs = {}
    for job in jobs:
        closing_value = job.get("closing_at")
        if not isinstance(closing_value, str) or not closing_value:
            raise ValueError(f"Missing closing_at in verified job record {job.get('id', '<no id>')}")
        closing_at = datetime.fromisoformat(closing_value.replace("Z", "+00:00"))
        if closing_at.tzinfo is None:
            raise ValueError(f"closing_at must include a timezone in {job.get('id', '<no id>')}")
        if closing_at.astimezone(IST) <= now:
            continue
        validate_job_record(job, now)
        active_jobs[job["id"]] = job

    payload = {
        "last_verified_at": now.isoformat(),
        "items": list(active_jobs.values()),
    }
    DATA_FEED_PATH.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = DATA_FEED_PATH.with_suffix(".json.tmp")
    temporary_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    os.replace(temporary_path, DATA_FEED_PATH)
    logger.info("Wrote %d verified active records to %s.", len(active_jobs), DATA_FEED_PATH)
    return len(active_jobs)


def pick_notification_url(row: BeautifulSoup, base_url: str) -> str | None:
    pdf_candidate = None
    first_candidate = None
    for anchor in row.find_all("a", href=True):
        verified_url = official_https_url(urljoin(base_url, anchor["href"]))
        if not verified_url:
            continue
        if first_candidate is None:
            first_candidate = verified_url
        if verified_url.lower().endswith(".pdf") and pdf_candidate is None:
            pdf_candidate = verified_url
    return pdf_candidate or first_candidate


def discover_employment_news(session: requests.Session) -> list[dict]:
    logger.info("Discovering vacancies from Employment News (AllJobs)...")
    candidates = []
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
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
        issued_index: int | None = None
        authority_index: int | None = None
        title_index: int | None = None
        closing_index: int | None = None
        issued_month_first = False
        closing_month_first = False

        for row in rows:
            cells = row.find_all(["td", "th"], recursive=False)
            values = [cell.get_text(" ", strip=True).casefold() for cell in cells]
            issue = next((i for i, v in enumerate(values) if "issue" in v or "advertisement date" in v or "date of publication" in v), None)
            authority = next((i for i, v in enumerate(values) if "organization" in v or "organisation" in v), None)
            title = next((i for i, v in enumerate(values) if "post" in v or "vacancy" in v), None)
            closing = next((i for i, v in enumerate(values) if "closing" in v or "last date" in v), None)
            if issue is not None and authority is not None and title is not None and closing is not None:
                header_row = row
                issued_index, authority_index, title_index, closing_index = issue, authority, title, closing
                issued_month_first = bool(re.search(r"\bmm\s*/\s*dd\b", values[issue]))
                closing_month_first = bool(re.search(r"\bmm\s*/\s*dd\b", values[closing]))
                break

        if (
            header_row is None
            or issued_index is None
            or authority_index is None
            or title_index is None
            or closing_index is None
        ):
            raise RuntimeError("The Employment News table headers do not match the expected verified-source format.")

        now = datetime.now(IST)
        seen_ids = set()

        for tr in rows:
            if tr.find_parent("table") is not target_table or tr is header_row:
                continue
            cells = tr.find_all(["td", "th"], recursive=False)
            if max(issued_index, authority_index, title_index, closing_index) >= len(cells):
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
            closing_at = datetime.combine(closing_date, time(23, 59, 59), tzinfo=IST)
            if published_at > now or closing_at <= now:
                continue

            notification_url = pick_notification_url(tr, EMPLOYMENT_NEWS_URL)
            source_url = official_https_url(r.url)
            if not source_url:
                raise RuntimeError(f"Employment News source URL is not an approved official URL: {r.url}")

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

    except requests.exceptions.SSLError as exc:
        raise SourceCertificateExpiredError(f"Employment News SSL certificate verification failed: {exc}") from exc
    except requests.RequestException as exc:
        raise RuntimeError(f"Official Employment News source is unreachable: {exc}") from exc

    logger.info("Discovered %d verified active records from Employment News.", len(candidates))
    return candidates


def main() -> None:
    logger.info("=== STARTING RECRUITMENT INGESTION PIPELINE ===")
    session = build_session()
    try:
        all_jobs = discover_employment_news(session)
        verified_count = write_feed(all_jobs)
        logger.info("=== PIPELINE COMPLETED: %s active verified records ===", verified_count)
    except SourceCertificateExpiredError as exc:
        logger.warning("%s Keeping existing verified feed intact without failing workflow.", exc)
        sys.exit(0)
    except Exception:
        logger.exception("Recruitment feed update failed closed; the prior feed was preserved.")
        sys.exit(1)


if __name__ == "__main__":
    main()

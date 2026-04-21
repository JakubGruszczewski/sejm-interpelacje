import json
import time
import logging
from pathlib import Path
from datetime import date
from typing import Union

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger(__name__)

BASE_URL = "https://api.sejm.gov.pl/sejm"
TERM = 10
DATE_FROM = date(2023, 11, 13)
DATE_TO = date(2024, 12, 31)
DATA_DIR = Path("data")
PAGE_SIZE = 100
REQUEST_DELAY = 0.15


def build_session() -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=5,
        backoff_factor=1.0,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"],
    )
    session.mount("https://", HTTPAdapter(max_retries=retry))
    session.headers["Accept"] = "application/json"
    return session


def get(session: requests.Session, path: str, **params) -> Union[dict, list]:
    response = session.get(f"{BASE_URL}/{path}", params=params, timeout=30)
    response.raise_for_status()
    return response.json()


def fetch_mps(session: requests.Session) -> list[dict]:
    log.info("Fetching MPs (term %d)", TERM)
    mps = get(session, f"term{TERM}/MP")
    log.info("  -> %d MPs", len(mps))
    return mps


def fetch_interpellations(session: requests.Session) -> list[dict]:
    results = []
    offset = 0

    log.info(
        "Fetching interpellations  %s → %s",
        DATE_FROM.isoformat(),
        DATE_TO.isoformat(),
    )

    while True:
        batch = get(
            session,
            f"term{TERM}/interpellations",
            since=DATE_FROM.isoformat(),
            till=DATE_TO.isoformat(),
            limit=PAGE_SIZE,
            offset=offset,
        )

        if not batch:
            break

        results.extend(batch)
        log.info("  offset=%-5d  batch=%-3d  total=%d", offset, len(batch), len(results))

        if len(batch) < PAGE_SIZE:
            break

        offset += PAGE_SIZE
        time.sleep(REQUEST_DELAY)

    log.info("  -> %d interpellations", len(results))
    return results


def save(data: object, filename: str) -> None:
    path = DATA_DIR / filename
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    log.info("Saved  %s  (%d records)", path, len(data) if isinstance(data, list) else 1)


def main() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    session = build_session()

    mps = fetch_mps(session)
    save(mps, "mps.json")

    interpellations = fetch_interpellations(session)
    save(interpellations, "interpellations.json")


if __name__ == "__main__":
    main()

"""OnNetwork schedule client. No HTML fallback."""
import asyncio
from dataclasses import dataclass
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

URL = "https://onnetwork.polskieradio.pl/Schedule/GetByDate"
WARSAW = ZoneInfo("Europe/Warsaw")


class InvalidKey(Exception):
    """The service rejected the configured key."""


class ScheduleError(Exception):
    """The service could not provide a usable schedule."""


@dataclass(frozen=True, order=True)
class Broadcast:
    start: datetime
    end: datetime
    title: str
    presenters: str


def _utc(value):
    dt = datetime.fromisoformat(value)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=WARSAW)
    return dt.astimezone(timezone.utc)


def parse_schedule(payload):
    if not isinstance(payload, dict) or payload.get("exception") or payload.get("Exception"):
        raise ScheduleError("Invalid schedule envelope")
    items = payload.get("data")
    if items is None:
        items = payload.get("Data", payload.get("items"))
    if not isinstance(items, list):
        raise ScheduleError("Missing schedule list")
    broadcasts = set()
    try:
        for row in items:
            start = _utc(row["fullStartTime"])
            end = _utc(row["fullStopTime"])
            title = " ".join(row["title"].split())
            if not title or end <= start:
                raise ScheduleError("Invalid broadcast title or time")
            hosts = [
                " ".join(filter(None, (h.get("name"), h.get("surname"))))
                for h in row.get("hosts") or [] if isinstance(h, dict)
            ]
            broadcasts.add(Broadcast(start, end, title, ", ".join(filter(None, hosts))))
    except (ValueError, KeyError, TypeError, AttributeError) as err:
        raise ScheduleError("Invalid broadcast fields") from err
    return tuple(sorted(broadcasts))


async def fetch_day(session, key, day):
    if not key or not key.isascii() or not key.isprintable():
        raise InvalidKey
    async with asyncio.timeout(20):
        async with session.get(
            URL,
            params={"station": "Trójka", "date": day.isoformat()},
            headers={"Accept": "application/json", "x-api-key": key},
            allow_redirects=False,
        ) as response:
            if response.status in (401, 403):
                raise InvalidKey
            if response.status != 200:
                raise ScheduleError(f"Schedule HTTP status {response.status}")
            try:
                payload = await response.json(content_type=None)
            except ValueError:
                raise ScheduleError("Invalid schedule JSON") from None
    return parse_schedule(payload)

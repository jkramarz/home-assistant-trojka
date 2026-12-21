"""Offline tests for the Trójka API client. Run with python3 tests/test_trojka_api.py."""
import importlib.util
from datetime import date
from pathlib import Path
import unittest
from unittest.mock import AsyncMock, MagicMock

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    "trojka_schedule", root / "custom_components/trojka_radio/schedule.py"
)
api = importlib.util.module_from_spec(spec)
spec.loader.exec_module(api)


def slot(hour):
    return {
        "title": "Aksamit",
        "fullStartTime": f"2026-12-21T{hour}:05:00",
        "fullStopTime": f"2026-12-21T{hour+1}:00:00",
        "hosts": [{"name": "Jan", "surname": "Test"}],
    }


class ScheduleTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.day = date(2026, 12, 21)
        self.session = MagicMock()
        self.response = self.session.get.return_value.__aenter__.return_value
        self.response.status = 200
        self.response.json = AsyncMock(return_value={"Data": [slot(20), slot(19)]})

    async def test_get_day(self):
        rows = await api.fetch_day(self.session, "fixture", self.day)
        self.session.get.assert_called_once_with(
            "https://onnetwork.polskieradio.pl/Schedule/GetByDate",
            params={"station": "Trójka", "date": "2026-12-21"},
            headers={"Accept": "application/json", "x-api-key": "fixture"},
            allow_redirects=False,
        )
        self.assertEqual([r.start.hour for r in rows], [18, 19])
        self.assertEqual(rows[0].presenters, "Jan Test")
        self.assertEqual(rows[0].title, rows[1].title)

    async def test_status_codes(self):
        for status in (401, 403, 302, 429, 500):
            self.response.status = status
            with self.assertRaises(api.InvalidKey if status in (401, 403) else api.ScheduleError):
                await api.fetch_day(self.session, "fixture", self.day)
        self.response.json.assert_not_called()

    async def test_no_key(self):
        with self.assertRaises(api.InvalidKey):
            await api.fetch_day(self.session, "", self.day)
        self.session.get.assert_not_called()

    def test_summer_time(self):
        row = slot(19)
        row["fullStartTime"] = "2026-06-01T19:05:00"
        row["fullStopTime"] = "2026-06-01T18:00:00Z"
        event, = api.parse_schedule({"data": [row]})
        self.assertEqual((event.start.hour, event.end.hour), (17, 18))

    def test_bad_schedule(self):
        for payload in (None, {}, {"exception": "error", "data": []}, {"Data": [{}]}):
            with self.assertRaises(api.ScheduleError):
                api.parse_schedule(payload)


if __name__ == "__main__":
    unittest.main()

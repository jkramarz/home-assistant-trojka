"""Set up or rotate an OnNetwork key."""
from datetime import datetime

from aiohttp import ClientError
from homeassistant import config_entries
from homeassistant.const import CONF_API_KEY
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

from . import DOMAIN
from .schedule import InvalidKey, ScheduleError, WARSAW, fetch_day

KEY = vol.Secret(CONF_API_KEY) if hasattr(vol, "Secret") else CONF_API_KEY
SCHEMA = vol.Schema({
    vol.Required(KEY): selector.TextSelector(
        selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
    )
})


class TrojkaFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return await self._form("user", user_input)

    async def async_step_reconfigure(self, user_input=None):
        return await self._form("reconfigure", user_input, self._get_reconfigure_entry())

    async def async_step_reauth(self, entry_data):
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input=None):
        return await self._form("reauth_confirm", user_input, self._get_reauth_entry())

    async def _form(self, step, user_input, entry=None):
        errors = {}
        if user_input is not None:
            key = user_input[CONF_API_KEY].strip()
            try:
                rows = await fetch_day(
                    async_get_clientsession(self.hass), key, datetime.now(WARSAW).date()
                )
                if not rows:
                    raise ScheduleError("Empty schedule")
            except InvalidKey:
                errors["base"] = "invalid_auth"
            except (ClientError, TimeoutError, ScheduleError):
                errors["base"] = "cannot_connect"
            else:
                data = {CONF_API_KEY: key}
                if entry is not None:
                    return self.async_update_reload_and_abort(entry, data_updates=data)
                return self.async_create_entry(title="Trójka Radio", data=data)
        return self.async_show_form(step_id=step, data_schema=SCHEMA, errors=errors)

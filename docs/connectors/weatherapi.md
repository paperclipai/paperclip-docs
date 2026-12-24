---
paperclip_version: v2026.1221.0
seo_title: WeatherAPI Connector
seo_description: Current weather, forecasts with alerts, astronomy, time zones, and location search. Connect with an API key and set per-action permissions in Paperclip.
---

# WeatherAPI

Current weather, forecasts with alerts, astronomy, time zones, and location search.

## Before you connect

- A WeatherAPI account with access to the resources you want agents to use.
- For key-based setup, **Your WeatherAPI key** from [WeatherAPI](https://www.weatherapi.com/my/).

## Connect WeatherAPI

1. Open **Plugins**, select **WeatherAPI**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Your WeatherAPI key** and select **Connect**.

Copy your API key from the WeatherAPI account dashboard. Paperclip stores the key in the encrypted vault and attaches it securely on upstream requests.

Paperclip connects to `https://api.weatherapi.com/v1`.

## What agents can do

Paperclip classifies WeatherAPI's tools by risk level:

- **Read** — `weatherapi_get_current`, `weatherapi_get_forecast`, `weatherapi_search_locations`, `weatherapi_get_astronomy`, and `weatherapi_get_timezone`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using WeatherAPI, look up the current weather forecast for Seattle and summarize the high and low temperatures.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/weatherapi/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [WeatherAPI documentation](https://www.weatherapi.com/docs/)

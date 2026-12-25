---
paperclip_version: v2026.1221.0
seo_title: Open-Meteo Connector
seo_description: Weather forecasts, place geocoding, air quality, and historical weather. Connect with no credentials required and set per-action permissions in Paperclip.
---

# Open-Meteo

Weather forecasts, place geocoding, air quality, and historical weather.

## Before you connect

- No Open-Meteo account or API key is required. This connector reads from Open-Meteo's public API.

## Connect Open-Meteo

1. Open **Plugins**, select **Open-Meteo**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Open-Meteo provides free, open-access weather forecast, geocoding, air quality, and historical weather REST APIs with no API key required.

Paperclip connects to `https://api.open-meteo.com/v1`.

## What agents can do

Paperclip classifies Open-Meteo's tools by risk level:

- **Read** — `open_meteo_geocode_location`, `open_meteo_get_forecast`, `open_meteo_get_air_quality`, and `open_meteo_get_historical_weather`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Open-Meteo and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Open-Meteo, look up the current weather forecast for Seattle and summarize the high and low temperatures.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/open-meteo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Open-Meteo documentation](https://open-meteo.com/en/docs)

---
paperclip_version: v2026.1207.0
seo_title: Recognized but Unlisted Providers
seo_description: The provider definitions present in the Paperclip catalog but withheld from the Plugins list, and the providers that gate access behind their own approval.
---

# Providers Paperclip recognizes but does not list

Reference for the inventory behind the catalog. If you are looking for a connector to set up, start at [Connectors](../connectors.md). Apart from the providers this page notes as listed again, everything on this page is either withheld from the **Plugins** list or blocked by the provider, so it has no direct connector you can set up from the catalog today.

Two separate things get confused here, so they are listed separately. A **withheld** provider has a complete definition that Paperclip still recognizes, but it is deliberately kept out of the customer-facing list. A **provider-gated** one is not offered because the provider itself will not let an independently registered client connect.

> **Note:** Catalog visibility can change between releases; recognition is not a promise of availability. Existing connections still need to be verified independently.

## Withheld from the Plugins list

Paperclip keeps recognition and visibility as separate things: a definition can stay in the catalog while being hidden from the store. The comment on the hidden set in the App source gives the reason — separating the two means pulling a provider out of the list does not have to break connections somebody already saved.

What we can confirm at this release: the definitions below are present, Paperclip still resolves them, and they are filtered out of the list you browse. What we did not do is connect or run any of them, so whether a connection saved earlier still works is unverified here. If you have one, [Verify a connector and fix a broken one](verify-and-troubleshoot.md) is how to find out, and the answer is specific to your instance.

None of these have connector pages, and none can be added from the catalog.

As of Paperclip v2026.1023.0, Bitly, Context7, and Make have left this list and are back in the catalog — see [Bitly](bitly.md), [Context7](context7.md), and [Make](make.md). ClickUp and Klaviyo have joined it: their definitions exist, but they stay out of the list you browse.

[monday.com](monday.md), [Coda](coda.md), [Kernel](kernel.md), [Local Falcon](local-falcon.md), [Sanity](sanity.md), [Ticket Tailor](ticket-tailor.md), and [TickTick](ticktick.md) have left the list and are in the [catalog](../connectors.md#the-catalog). monday.com connects there with a monday.com API token.

| Provider | Slug |
| --- | --- |
| beehiiv | `beehiiv` |
| Brex | `brex` |
| Candid | `candid` |
| ClickUp | `clickup` |
| Egnyte | `egnyte` |
| Embat | `embat` |
| Klaviyo | `klaviyo` |
| Manufact | `manufact` |
| O'Reilly | `oreilly` |
| PlanetScale | `planetscale` |
| Razorpay | `razorpay` |
| Similarweb | `similarweb` |
| Xero | `xero` |

## Composio: listed again, old connections retired

Composio used to sit in the withheld list above. It is back in the **Plugins** list as a regular remote MCP connection through Composio Connect — see [Connect apps through an MCP aggregator](mcp-aggregators.md).

Connections made through the older Composio broker are a different matter. That broker is retired, so those connections no longer run: they show as unhealthy, their tools are not offered to agents, and calls to them are refused. Paperclip tells you what to do in the connection itself:

> *"This legacy Composio connection is no longer supported. Add a new Composio MCP connection from Connectors, then remove this connection. Existing credentials and permissions are not migrated."*

In practice: connect Composio again from **Plugins**, set up access and action permissions on the new connection, then remove the old one. Nothing carries over automatically.

## Gated by the provider

These are recorded as blocked because of a requirement on the provider's side. The requirement is theirs, not Paperclip's, and it has to be lifted or granted by them — there is no setting in Paperclip that works around it.

| Provider | What the provider requires |
| --- | --- |
| G2 (`g2`) | G2 has to enable cross-application token introspection before an independently registered client can connect at all. There is no customer-side application process for this. |
| monday.com (`monday`) | monday.com's hosted MCP server rejects Paperclip's callback address during automatic client registration. monday.com has to allowlist the callback before MCP sign-in can work; an account administrator may also need to approve. [monday.com](monday.md) is in the catalog with its API token method, which does not use this sign-in. |
| Zomato (`zomato`) | Zomato limits third-party clients and requires each redirect URI to be allowlisted. Both steps happen on Zomato's side. |

Vercel's own MCP server is still recorded as blocked, because Vercel approves MCP clients itself. The Vercel [connector](vercel.md) uses an access token rather than Vercel's approved MCP clients, so it is back in the **Plugins** list.

If you need one of these now, the routes that do not depend on the provider's client approval are in [Can't find your app?](../connectors.md#cant-find-your-app) — a custom server where the provider permits one, an MCP aggregator, or a workspace and a CLI.

## Related

- [Connectors](../connectors.md) — the catalog you can actually set up from.
- [Connect a custom MCP server](custom-mcp-servers.md) — the path for a service with no catalog entry.
- [Verify a connector and fix a broken one](verify-and-troubleshoot.md) — checking whether a connection you already have still works.

---
paperclip_version: v2026.1214.0
seo_title: LinkedIn Connector
seo_description: Let agents publish and delete posts on your personal LinkedIn profile, connect with Paperclip's app or your own, and keep each post behind your approval.
---

# LinkedIn

Agents can publish posts on your personal LinkedIn profile, and delete them again. Use it when you want an agent to draft and share an update under your name.

> **Warning:** A post goes out under your own LinkedIn profile, and it is public unless the agent asks for connections only.

## Before you connect

- The LinkedIn account the posts should appear under. The connection is personal: it signs in as one LinkedIn member.
- To use your own LinkedIn app instead of Paperclip's, an app in the [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) with the **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn** products enabled, and its client ID and secret.

There are two ways to connect:

| Method | What you need | When it is offered |
| --- | --- | --- |
| Paperclip's LinkedIn app | Nothing to register. You sign in to LinkedIn and approve access | When your instance is enrolled with Paperclip Cloud and Cloud offers the LinkedIn profile |
| Your own LinkedIn app | A LinkedIn app you register yourself, with its client ID and secret | When you'd rather the app be yours, or Paperclip's app isn't offered |

Both ask LinkedIn for the `openid`, `profile`, `email`, and `w_member_social` scopes.

## Connect LinkedIn

1. Open **Plugins**, select **LinkedIn**, and pick the method you want.
2. With your own app, register Paperclip's callback URL in the LinkedIn app's OAuth 2.0 settings. It is the `/api/tools/oauth/callback` route on your instance's address. Then enter the client ID and secret.
3. Sign in to LinkedIn and approve access.

When LinkedIn rejects the access token, the agent's call fails with a message that standard LinkedIn tokens expire after 60 days and that you should reconnect LinkedIn.

If the sign-in left Paperclip no refresh token, Paperclip stops an agent's call to an **Allowed** action before it reaches LinkedIn once the token is about to expire:

- With Paperclip's LinkedIn app, from an hour before the token expires. The call fails with `oauth_reauthorization_required` and *"Managed authorization must be reconnected"*.
- With your own LinkedIn app, from a minute before it expires. The call fails with `oauth_refresh_missing` and *"OAuth credentials have expired and no refresh token is available"*.

Either way, reconnect LinkedIn to get a new token. See [Reauthorize, revoke, or disconnect](reauthorize-and-disconnect.md).

Paperclip's health check for LinkedIn refreshes the credential too. Once a check runs in that window, LinkedIn shows **Needs attention** on **Plugins**, with *"Access to this app ended. Reconnect to continue."* for Paperclip's app or *"OAuth credentials have expired and need to be reconnected."* for your own.

For an **Ask first** action you've already approved, the card on the task reads **Approved · Sign-in needed**: *"Your approval is saved. Reconnect the app to continue. Paperclip will check the account and action again before it runs."* The card's **Reconnect LinkedIn** button takes you to the connection so you can reconnect it.

## What agents can do

The connector has three actions:

| Action | What it does | Risk |
| --- | --- | --- |
| Get LinkedIn profile | Reads the signed-in member's name, email, picture, and person URN | Read |
| Publish LinkedIn post | Publishes a post of up to 3,000 characters, optionally with a link card for an `https://` address. The audience is `PUBLIC` unless the agent asks for `CONNECTIONS` | Destructive |
| Delete LinkedIn post | Permanently deletes a post by its URN (`urn:li:share:…` or `urn:li:ugcPost:…`) | Destructive |

A post's author is always the member who signed in. Paperclip takes it from the connected profile, and the agent can't name a different one.

Reading your feed, sending messages, and managing Company Pages aren't among these actions.

## Choose access

| What an agent does | Suggested setting |
| --- | --- |
| Reads your profile | **Allowed** |
| Publishes a post | **Ask first** |
| Deletes a post | **Ask first**, or **Off** |

See [Set action permissions](action-permissions.md) for how each setting works.

## Try it

```txt
Using LinkedIn, tell me the name on the connected profile. Do not publish or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Fix |
| --- | --- |
| LinkedIn rejects the access token | Reconnect LinkedIn |
| A call fails with `oauth_reauthorization_required` or `oauth_refresh_missing` | Reconnect LinkedIn |
| LinkedIn denies access | If you use your own LinkedIn app, check that it has **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn** enabled, then reconnect |
| LinkedIn can't find the post | Check the post URN |
| LinkedIn rate limits a request | Wait before retrying |
| A post or deletion times out or returns an unclear result | It may still have gone through. Check LinkedIn before letting the agent retry |

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/linkedin/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Reauthorize, revoke, or disconnect](reauthorize-and-disconnect.md)
- [Share on LinkedIn documentation](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin)

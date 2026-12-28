# Veynode Marketplace

The MCP Apps that [Veynode](https://github.com/Veynode/veynode) offers under Marketplace, Apps. Veynode reads [`public/v1/apps.json`](public/v1/apps.json) from `https://veynode.com/marketplace/v1/apps.json`, so a new App is there for everybody within minutes, without a new version of Veynode.

## Propose an App

Open a pull request with one more entry in `public/v1/apps.json`:

```json
{
  "id": "my-app",
  "name": "My App",
  "by": "Who makes it",
  "what": "What it is for, in a few words",
  "website": "https://github.com/me/my-app",
  "license": "MIT",
  "needs": "Node.js 20",
  "icon": "icons/my-app.svg",
  "picture": "pictures/my-app.webp",
  "npm": "@me/my-app",
  "args": ["--stdio"]
}
```

- It is an MCP server, and at least one of its tools brings a page ([MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview)).
- It has either `npm`, a package that `npx` starts, with its `args`, or `url`, the `https` address of its service. There is no way to name another command.
- `name` has 40 characters at most. `license`, `needs`, `icon`, `picture` and `args` can be left out. No other fields are allowed.
- `icon` is an SVG or a square PNG of 180 px or more. `picture` is 1014 by 660 px. Neither is larger than 150 KB, and both are in this repository.
- An App that does not run on every system has a line in `systems`, below the Apps: `"my-app": ["mac", "linux"]`. There are `mac`, `linux` and `windows`. Veynode does not offer it to somebody none of whose computers can run it.
- `when`, also below the Apps, says with what the App helps: `"my-app": "Filling in a form"`, 200 characters at most. Agents read it to tell whether it fits what somebody has just had done, and may then name the App once. It says what the work is, and does not praise. An App without a line there is offered in the Marketplace only.
- With a service that wants an account, it lets apps register by themselves (OAuth with dynamic client registration), and allows addresses at `http://localhost`.

Each App is tried in Veynode before it is merged: on a computer and at the width of a phone. It is taken out again when it stops working or does something other than it says.

## Try it before

```sh
bun check.ts                                   # is the list as it should be?
bunx serve public                              # or anything else that serves files
VEYNODE_MARKETPLACE=http://localhost:3000/v1/apps.json vn
```

## Publish

`bunx wrangler deploy` puts `public` at `veynode.com/marketplace/`. Older versions of Veynode go on reading `v1`: an entry with a field they do not know is left out there, so what every entry needs only changes in a `v2`, and `systems` and `when` are beside the entries.

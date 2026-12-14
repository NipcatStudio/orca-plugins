# Nipcat Studio Orca Plugins

`orca-catalog.json` lists versioned plugin releases. Each directory under `plugins/` contains a standalone plugin. `plugins/discord-connector/` contains the manifest, worker and Discord settings panel.

## Install and update

Run these commands on the Orca host. For a private repository, Git on that host must already have read access.

```sh
orca plugin catalog add https://github.com/NipcatStudio/orca-plugins.git --json
orca plugin catalog list --json
orca plugin install nipcatstudio.discord-connector --catalog https://github.com/NipcatStudio/orca-plugins.git --json
orca plugin list --json
orca plugin update nipcatstudio.discord-connector --json
```

If a command returns `approval_required`, review the source and permissions, then repeat that command with `--approve <fingerprint>` using its own fingerprint before continuing. Configure the connector in **Discord settings**.

## Release

Validate and commit the plugin files first. Run `orca plugin release-entry plugins/discord-connector --json` at that commit, prepend the release to the catalog, then run `orca plugin validate orca-catalog.json` before committing the catalog separately.

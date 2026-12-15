# SLA Sentinel

Uptime monitors lie by omission. A page can return HTTP 200 while showing
a maintenance banner, an error message, or data from three days ago. The
monitor says green, users say broken.

SLA Sentinel checks the content, not just the status code. You register a
service with a plain-language criterion, something like "the response
contains a current BTC price in USD" or "the page shows today's menu".
Each probe fetches the URL on GenLayer and validators judge whether the
criterion actually holds: ok, degraded, or down.

Notes from building it:

- A failed fetch is a verdict, not an error. If validators cannot reach
  the service, the probe records "down" instead of reverting. A monitor
  that crashes when the service is down is not much of a monitor.
- Validators only need to agree on the status word. The reason sentence
  is stored for humans and left out of the consensus check.
- The contract keeps the boring SLA numbers: total probes, ok probes,
  uptime percentage, incident count, current ok streak, and the last 50
  probe results. Incidents count transitions into a bad state, so one
  long outage is one incident, not fifty.

## What is in here

- `contracts/sla_sentinel.py` - the Intelligent Contract
- `frontend/index.html` - status page that reads services from StudioNet
  with genlayer-js from a CDN. No build step.
- `scripts/deploy.mjs` - deploys, registers a demo service (a public
  price API), probes it once, prints the record.
- `tests/test_logic.py` - small checks on the status rules.

## Run it

```
npm install genlayer-js
PRIVATE_KEY=0x... node scripts/deploy.mjs
```

Put the printed address into the `CONTRACT` constant in
`frontend/index.html` and open the page to see the status board.

## Deployed

StudioNet: `0xd2fE59AEcAbCef3EbBA74edF670899aa32B16B3c`
Explorer: https://explorer-studio.genlayer.com/address/0xd2fE59AEcAbCef3EbBA74edF670899aa32B16B3c

First live probe: Coinbase BTC spot price, status ok, uptime 100% over 1 probe.

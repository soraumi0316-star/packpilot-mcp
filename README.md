# PackPilot MCP & Agent Trials API

Compare small-parcel packing plans from a local AI client. [Try PackPilot](https://agent-trials.soraumi0316.chatgpt.site/#pack) · [API guide](https://agent-trials.soraumi0316.chatgpt.site/integrate) · [Human Signal](https://agent-trials.soraumi0316.chatgpt.site/#human)

## Try one shipment

Use Node.js 22 or newer. No package installation or API key is required. Review the adapter before enabling it.

```sh
node packpilot.mjs --demo
```

The example compares a $11.40 baseline with $8.30 postage, $0.75 materials and $0.75 labor. Expected estimate $9.80, potential savings $1.60. This example is synthetic. Check stock, protective packaging, carrier eligibility and physical fit before shipping.

## Connect your client

Configure a local MCP stdio server with the command `node` and a single argument pointing at the absolute path to `packpilot.mjs`. The adapter exposes only `packpilot_estimate`. It uses MCP protocol 2025-06-18. The following is an example configuration.

```json
{"mcpServers":{"packpilot":{"command":"node","args":["/absolute/path/to/packpilot.mjs"]}}}
```

The adapter sends only quantities to the Agent Trials HTTPS endpoint. Use non-sensitive numeric input in millimeters, grams and USD cents. No customer details, identifiers, addresses, credentials or order files. No shipping or payment operation. No result guarantees. A missing plan is inconclusive.

## Human Signal

The OpenAPI document also describes a separate optional five-second headline test. Only use public text and invite consenting adults. The study key is private. Never put keys or results in GitHub issues. Tests expire after seven days. No recruitment or rewards included.

## Business pilots

For integration feedback, open an issue describing the workflow using synthetic examples only. To discuss pricing privately, reply to your invitation email. Trials are free.

// Deploy to StudioNet and run one real round trip.
// Usage: PRIVATE_KEY=0x... node scripts/deploy.mjs
import { readFileSync } from "fs";
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

const key = process.env.PRIVATE_KEY;
if (!key) { console.error("set PRIVATE_KEY"); process.exit(1); }
const account = createAccount(key);
const client = createClient({ chain: studionet, account });
const fees = await client.estimateTransactionFees();
const code = readFileSync(new URL("../contracts/sla_sentinel.py", import.meta.url), "utf8");

async function send(fn, label) {
  const hash = await fn();
  console.log(label, "tx", hash);
  const receipt = await client.waitForTransactionReceipt({
    hash, status: TransactionStatus.ACCEPTED, retries: 120, interval: 3000,
  });
  return receipt;
}

const deployReceipt = await send(
  () => client.deployContract({ code, args: [], fees }), "deploy");
const address = deployReceipt.data?.contract_address || deployReceipt.contractAddress;
console.log("contract", address);
if (!address) { console.log(JSON.stringify(deployReceipt).slice(0, 2000)); process.exit(1); }

await send(() => client.writeContract({ address, functionName: "register_service",
  args: ["Coinbase BTC spot price",
         "https://api.coinbase.com/v2/prices/BTC-USD/spot",
         "The response is JSON containing a current BTC price amount in USD."], fees }), "register");
await send(() => client.writeContract({ address, functionName: "probe", args: ["svc-1"], fees }), "probe");
console.log(await client.readContract({ address, functionName: "get_service", args: ["svc-1"] }));

console.log("explorer https://explorer-studio.genlayer.com/address/" + address);

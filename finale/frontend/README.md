# Tornado Cash Tutorial frontend

The complete Next.js frontend for the tutorial's educational ETH mixer. This is the application originally kept in `NFTA-Tornado`, consolidated here with its Circom circuits and Solidity contracts.

## Start the interface

From the repository root:

```sh
cd finale/frontend
npm ci
npm run dev
```

Open `http://localhost:3000`.

To build the frontend:

```sh
npm run build
npm start
```

These commands use this directory's package manifest and lockfile.

## Follow the code

| Path | Purpose |
| --- | --- |
| [`components/Interface.js`](components/Interface.js) | Wallet connection, deposit notes, witness inputs, proving, and transaction submission |
| [`pages/index.js`](pages/index.js) | Application page and browser snarkjs bundle |
| [`circuit/witness_calculator.js`](circuit/witness_calculator.js) | Witness calculation helper |
| [`json/Tornado.json`](json/Tornado.json) | Contract ABI and compiled artifact |
| [`public/deposit.wasm`](public/deposit.wasm) | Commitment-calculation circuit |
| [`public/withdraw.wasm`](public/withdraw.wasm) | Withdrawal circuit |
| [`public/setup_final.zkey`](public/setup_final.zkey) | Archived Groth16 proving key |
| [`public/js/snarkjs.min.js`](public/js/snarkjs.min.js) | Browser proof-generation library |
| [`utils/$u.js`](utils/$u.js) | Number, bit, and proof-coordinate conversions |

The corresponding [circuit source](../circuit/) and [Hardhat contracts](../backend/) are in the same tutorial repository.

## Original integration settings

The archived wallet flow expects Goerli, chain ID `5`, and a hardcoded contract address in `components/Interface.js`. Deposits and withdrawals use a denomination of `0.1 ETH`.

To connect a different test environment, align the wallet network check, deployed contract address, ABI, circuit WASM, proving key, and Solidity verifier. Starting the frontend serves the interface; contract deployment is a separate step.

The saved deposit note contains the secret and nullifier as Base64-encoded JSON. Handle it as secret material.

## Prototype status

The root [tutorial guide](../../README.md#inside-the-finale) describes a known verifier-integration defect in the archived withdrawal contract: a successful call is checked, but the verifier's Boolean result is ignored. Use the application for study and local experiments, and read that note before working with the contract.

Return to the [series map](../../README.md#series-map) for the presentations, notes, and episode code.

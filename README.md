# Tornado Cash Tutorial

**Learn how the pieces of a zero-knowledge mixer fit together.**

Slides, notes, Circom circuits, Solidity contracts, and the complete demo frontend for learning how a Tornado Cash-style mixer is assembled. Originally created for NFTA's Tornado tutorial series, this repository brings the series resources and application code together.

The original video series has been taken down; the resources are preserved here as a standalone learning archive.

The material follows a path from finite fields and discrete logarithms to arithmetic circuits, Groth16 proofs, and an educational ETH mixer prototype.

[Series map](#series-map) · [Inside the finale](#inside-the-finale) · [Try a proof](#try-a-proof) · [Compile a circuit](#compile-a-circuit) · [Integration notes](#integration-notes)

## What this repository contains

- **The mathematics:** presentations, worked examples, and notes on the ideas behind zero-knowledge proofs.
- **The building blocks:** Circom examples, MiMC5 and Pedersen hashing code, and Groth16 setup/proof artifacts.
- **The application:** Solidity contracts, withdrawal and commitment circuits, and a Next.js frontend assembled in `finale/`.

The complete application lives under [`finale/`](finale/). The frontend from the original `NFTA-Tornado` project is included in [`finale/frontend/`](finale/frontend/), alongside the circuit and contract source. Its witness calculator, contract ABI, WASM files, proving key, and static assets are all included. See the [frontend setup guide](finale/frontend/README.md) to get started.

## Series map

The episode folders preserve the original teaching order. Start with the presentations and notes, then follow the source examples into the finale.

| Part | Topic | Resources |
| --- | --- | --- |
| Series disclaimer | Context for the educational project | [Presentation](disclaimer/presentation.pdf) |
| Episode 1 | Finite fields: numbers for cryptography | [Presentation](ep1/presentation.pdf) |
| Episode 2 | Security and the discrete logarithm problem | [Notes](ep2/notes.pdf) |
| Episode 3 | Introduction to zero-knowledge proofs | [Presentation](ep3/presentation.pdf) |
| Episode 4 | Mathematics of zero-knowledge proofs | [Notes](ep4/notes.pdf) · [Worked example](ep4/example.pdf) |
| Episode 5 | Arithmetic circuits in Circom 2 | [Notes](ep5/notes.pdf) · [Circuit](ep5/circuit.circom) |
| Episode 6 | Implementing MiMC5 hashing | [Circom](ep6/circuit.circom) · [Solidity](ep6/Hasher.sol) · [Utilities](ep6/) |
| Episode 7 | Groth16 setup and proof generation | [Notes](ep7/notes.pdf) · [Code and artifacts](ep7/code/) |
| Episode 8 | Protocol whitepaper read-through | [Notes](ep8/notes.pdf) · [Whitepaper](ep8/whitepaper.pdf) |
| Episode 9 | Building the mixer's hashing functions | [Notes](ep9/notes.pdf) · [Hashing code](ep9/code/) |
| Finale | Assembling the application | [Circuits](finale/circuit/) · [Contracts](finale/backend/) · [Frontend](finale/frontend/) |

## Inside the finale

The intended flow combines a commitment, a Merkle path, and a withdrawal proof:

```mermaid
flowchart TD
    N["Secret and nullifier"] --> C["Pedersen commitment"]
    C --> D["Deposit contract and Merkle tree"]
    N --> W["Withdrawal circuit"]
    D -->|Merkle path| W
    W --> P["Groth16 proof"]
    P --> V["Contract verification and withdrawal"]
```

On deposit, the browser generates a secret and nullifier, computes their commitment, and sends the commitment with **0.1 ETH**. The contract inserts it into a **10-level Merkle tree** and emits the root and authentication path.

On withdrawal, the browser reconstructs the witness from the saved note and deposit event, then uses snarkjs to generate a Groth16 proof. The circuit is intended to connect the commitment's preimage to a stored root and public nullifier hash. The contract tracks spent nullifier hashes and pays the caller.

| Component | Role |
| --- | --- |
| [`commitment_hasher.circom`](finale/circuit/commitment_hasher.circom) | Pedersen hashes of the nullifier/secret pair and the nullifier alone |
| [`deposit.circom`](finale/circuit/deposit.circom) | Commitment and nullifier-hash calculation used by the browser |
| [`withdraw.circom`](finale/circuit/withdraw.circom) | Commitment recomputation and a 10-level authentication path |
| [`MiMCSponge.sol`](finale/backend/contracts/MiMCSponge.sol) | MiMC5 sponge hashing for the contract's tree |
| [`Tornado.sol`](finale/backend/contracts/Tornado.sol) | Deposits, stored roots, nullifier tracking, and withdrawals |
| [`Verifier.sol`](finale/backend/contracts/Verifier.sol) | Generated Groth16 proof verifier |
| [`Interface.js`](finale/frontend/components/Interface.js) | Wallet connection, notes, witness construction, and browser-side proving |

The withdrawal circuit declares `root`, `nullifierHash`, and `recipient` as public inputs. The secret, nullifier, sibling hashes, and path directions are witness inputs. The saved withdrawal note is Base64-encoded JSON containing the secrets; Base64 is an encoding, not encryption.

> **Educational prototype with a known verifier-integration issue.** `Tornado.withdraw` checks whether a low-level verifier call succeeded, but does not decode the returned Boolean. The bundled `Verifier.verifyProof` can return `false` without reverting, so a `false` result can pass that check. The archived contract must not be relied on to enforce proof validity or hold real funds.

## Try a proof

Episode 7 is the smallest complete proof example. It includes a compiled circuit, sample inputs, a proving key, and a Solidity verifier. You can generate a witness and proof without compiling Circom first.

With Node.js and npm installed:

```sh
git clone https://github.com/darth-cy/NFTA-Tornado-Resources.git
cd NFTA-Tornado-Resources
mkdir -p build/ep7
```

Generate a witness from the included inputs:

```sh
node ep7/code/circuit_js/generate_witness.js \
  ep7/code/circuit_js/circuit.wasm \
  ep7/code/input.json \
  build/ep7/witness.wtns
```

Generate a proof, export its verification key, and verify it:

```sh
npx --yes snarkjs@0.5.0 groth16 prove \
  ep7/code/key_0001.zkey build/ep7/witness.wtns \
  build/ep7/proof.json build/ep7/public.json

npx --yes snarkjs@0.5.0 zkey export verificationkey \
  ep7/code/key_0001.zkey build/ep7/verification_key.json

npx --yes snarkjs@0.5.0 groth16 verify \
  build/ep7/verification_key.json \
  build/ep7/public.json build/ep7/proof.json
```

This example proves evaluation of the episode's 10-round MiMC5 circuit. The inputs `x` and `k` are private; the output hash is public. Generated files are written under `build/ep7/`.

The commands pin snarkjs to the version recorded by the finale frontend. The bundled ceremony and proving-key files are historical teaching artifacts.

## Compile a circuit

Episode 5 starts with a small polynomial:

$$
f(x,y) = x^2y + xy^2 + 17
$$

With the Circom 2 compiler installed, run these commands from the repository root:

```sh
mkdir -p build/ep5
circom ep5/circuit.circom --r1cs --wasm --sym -o build/ep5
printf '%s\n' '{"x":"2","y":"3"}' > build/ep5/input.json

node build/ep5/circuit_js/generate_witness.js \
  build/ep5/circuit_js/circuit.wasm \
  build/ep5/input.json \
  build/ep5/witness.wtns
```

For these inputs, the output is `47`. Follow the intermediate signals in [`ep5/circuit.circom`](ep5/circuit.circom) to see how each multiplication becomes an arithmetic constraint.

## Open the frontend

From the repository root:

```sh
cd finale/frontend
npm ci
npm run dev
```

Open `http://localhost:3000` to view the interface. Its archived wallet flow expects Goerli, chain ID `5`, and a hardcoded contract address. A working integration with another environment requires adapting those settings and deploying matching contracts.

## Integration notes

This repository preserves the original series examples and their separate project layouts:

- **Install dependencies in the relevant subproject.** The frontend and Hardhat backend have their own package manifests and lockfiles.
- **Review the original configuration.** [`hardhat.config.js`](finale/backend/hardhat.config.js) reads `NODE_URL`, `PRIVATE_KEY`, and the explorer `API_KEY` for its Goerli configuration. It lists Solidity compilers `0.8.17` and `0.6.11`.
- **Keep the artifacts consistent.** Circuit WASM, R1CS, proving keys, public-input order, Solidity verifiers, contract ABIs, and frontend configuration must describe the same build. Circuit changes require rebuilding the affected artifacts and setup.
- **Read the custom hashing code.** The series includes its own MiMC5 and Pedersen implementations, constants, and teaching examples.
- **Check the verifier integration first.** The low-level call/Boolean-result issue described above is a concrete correctness defect in the archived withdrawal contract.
- **Treat the backend test script as a placeholder.** Its `npm test` command exits with “no test specified”; this archive does not include a contract test suite.

The material is useful for tracing how the components connect and for local learning experiments. Read the [original series disclaimer](disclaimer/presentation.pdf) alongside the code.

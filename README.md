# SJITC Mini-Blockchain Lab

A small educational blockchain implemented in JavaScript for the SJITC blockchain technology lab. It demonstrates SHA-256 block hashes, transaction Merkle roots, proof-of-work mining, linked blocks, chain validation, and how changing block data affects later blocks.

## Requirements

- Node.js 16 or newer

## Run the project

From the project directory, run:

```bash
npm start
```

Or run the script directly:

```bash
node blockchain.js
```

No third-party packages are required; the project uses Node.js built-in modules.

## What the demo shows

- Builds and prints a sample chain of tea-cooperative transactions.
- Checks that the untampered chain is valid.
- Changes data in block 2 and shows that validation fails.
- Recalculates block 2 after tampering and shows that block 3's previous-hash link still fails validation.
- Mines sample blocks at difficulty 3, 4, and 5, printing each nonce, hash, and elapsed time in milliseconds.

Mining times depend on the computer and can vary between runs. Save the output from your own run for the lab report's timing table.

## Lab questions

1. **Why does changing block 2 invalidate block 3?** Block 3 stores the hash of block 2 as its `previousHash`. Changing block 2's contents changes its calculated hash, so its stored hash no longer matches; even if block 2 is re-mined, block 3 still points to the old hash.
2. **Why is proof of work expensive?** Finding a hash with the required leading zeroes involves repeatedly changing the nonce and hashing again. The expected number of attempts grows by about 16 times for each additional hexadecimal zero, so higher difficulty takes increasingly more computation.
3. **What would an attacker need to rewrite the chain?** The attacker would need to alter the target block, recompute its proof of work and that of every following block, and do so quickly enough to catch up with and overtake the honest chain. In a real network, this generally requires substantial mining power.

## Lab submission reminder

The assignment also requires a PDF report containing program outputs, a table of measured mining times for difficulty 3–5, and answers to the lab questions. This README and the source code do not replace uploading that PDF or submitting this repository URL in the course page.
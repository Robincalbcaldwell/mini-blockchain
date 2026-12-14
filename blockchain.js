const crypto = require("crypto");

/**
 * Helper: Compute SHA-256 hash of a string
 */
function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

/**
 * Step 7 (Extension): Compute a Merkle Root from an array of transactions
 */
function computeMerkleRoot(transactions) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return sha256("");
  }

  // Hash each transaction leaf first
  let layer = transactions.map((tx) => sha256(JSON.stringify(tx)));

  // Pairwise hash upward until one root hash remains
  while (layer.length > 1) {
    const nextLayer = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      // Duplicate the last hash if the number of nodes is odd
      const right = i + 1 < layer.length ? layer[i + 1] : left;
      nextLayer.push(sha256(left + right));
    }
    layer = nextLayer;
  }

  return layer[0];
}

/**
 * Step 1, 2 & 6: Block Class
 */
class Block {
  constructor(index, data, previousHash = "") {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data; // Array of transactions or payload object
    this.merkleRoot = computeMerkleRoot(Array.isArray(data) ? data : [data]);
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  // Step 2: SHA-256 over all block fields (including merkleRoot)
  calculateHash() {
    return sha256(
      this.index +
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.data) +
        this.merkleRoot +
        this.nonce
    );
  }

  // Step 6: Proof of Work (find nonce so hash starts with `difficulty` zeros)
  mineBlock(difficulty) {
    const target = "0".repeat(difficulty);
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

/**
 * Step 3, 4 & 5: Blockchain Class
 */
class Blockchain {
  constructor(difficulty = 3) {
    this.difficulty = difficulty;
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    const genesis = new Block(0, ["Genesis Block - Rwanda Tea Cooperative"], "0");
    genesis.mineBlock(this.difficulty);
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newBlock) {
    newBlock.previousHash = this.getLatestBlock().hash;
    newBlock.merkleRoot = computeMerkleRoot(
      Array.isArray(newBlock.data) ? newBlock.data : [newBlock.data]
    );
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }

  // Step 4: Validate integrity of hashes, Merkle roots, and previousHash links
  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Check 1: Verify Merkle root matches current transactions
      const expectedMerkle = computeMerkleRoot(
        Array.isArray(currentBlock.data) ? currentBlock.data : [currentBlock.data]
      );
      if (currentBlock.merkleRoot !== expectedMerkle) {
        return false;
      }

      // Check 2: Recompute hash and ensure it matches stored hash
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      // Check 3: Ensure link to previous block has not broken
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}

// ============================================================================
// EXECUTION & VERIFICATION (Steps 3, 4, 5, 6 & 7)
// ============================================================================

console.log("=== 1. Building Blockchain (Difficulty 3) ===");
const teaChain = new Blockchain(3);

teaChain.addBlock(
  new Block(1, [
    { batchId: "LOT-101", farmer: "Kigali Coop A", kg: 250, grade: "OP1" },
    { batchId: "LOT-102", farmer: "Nyamasheke Coop B", kg: 400, grade: "BP1" },
  ])
);

teaChain.addBlock(
  new Block(2, [
    { batchId: "LOT-103", farmer: "Gicumbi Coop C", kg: 320, grade: "PF1" },
    { batchId: "LOT-104", farmer: "Rulindo Coop D", kg: 180, grade: "OP1" },
  ])
);

teaChain.addBlock(
  new Block(3, [
    { batchId: "LOT-105", farmer: "Karongi Coop E", kg: 500, grade: "BP1" },
    { batchId: "LOT-106", farmer: "Nyamagabe Coop F", kg: 290, grade: "PF1" },
  ])
);

console.log(JSON.stringify(teaChain, null, 2));

// Step 4: Check validity before tampering
console.log("\n=== 2. Chain Validity Check (Before Tampering) ===");
console.log("Is blockchain valid? ->", teaChain.isChainValid()); // Expected: true

// Step 5: Tamper with Block 2 data
console.log("\n=== 3. Tampering with Block 2 Data ===");
teaChain.chain[2].data[0].kg = 9999; // Fraudulently alter delivery weight
console.log("Is blockchain valid after tampering? ->", teaChain.isChainValid()); // Expected: false

// Even if an attacker recalculates Block 2's hash & Merkle root, Block 3's previousHash still breaks:
teaChain.chain[2].merkleRoot = computeMerkleRoot(teaChain.chain[2].data);
teaChain.chain[2].hash = teaChain.chain[2].calculateHash();
console.log(
  "Is blockchain valid even after attacker recalculates Block 2 hash? ->",
  teaChain.isChainValid()
); // Expected: false

// Step 6: Benchmark Proof-of-Work Mining Time for Difficulty 3, 4, and 5
console.log("\n=== 4. Proof-of-Work Mining Benchmark (Difficulty 3, 4, 5) ===");
for (const diff of [3, 4, 5]) {
  const testBlock = new Block(1, [{ tx: "Benchmark Test", difficulty: diff }], "0000abc");
  const start = performance.now();
  testBlock.mineBlock(diff);
  const elapsedMs = (performance.now() - start).toFixed(2);
  console.log(
    `Difficulty ${diff} | Nonce: ${testBlock.nonce.toString().padEnd(8)} | Time: ${elapsedMs} ms | Hash: ${testBlock.hash}`
  );
}

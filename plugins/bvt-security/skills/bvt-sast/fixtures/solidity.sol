// SPDX-License-Identifier: MIT
// Test cases for rules/solidity.yml, not code to run. `semgrep --test --config rules/ fixtures/`
pragma solidity ^0.8.24;

contract Samples {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function withdrawBad(address payable to, uint256 amount) external {
        // ruleid: bvt-sol-tx-origin-auth
        require(tx.origin == owner, "not owner");
        // ruleid: bvt-sol-unchecked-low-level-call
        to.call{value: amount}("");
    }

    function withdrawGood(address payable to, uint256 amount) external {
        // ok: bvt-sol-tx-origin-auth
        require(msg.sender == owner, "not owner");
        // ok: bvt-sol-unchecked-low-level-call
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "transfer failed");
    }

    function pickWinner(uint256 players) external view returns (uint256) {
        // ruleid: bvt-sol-weak-randomness
        return uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender))) % players;
    }

    function upgrade(address impl, bytes calldata data) external {
        require(msg.sender == owner, "not owner");
        // ruleid: bvt-sol-delegatecall
        (bool ok, ) = impl.delegatecall(data);
        require(ok, "failed");
    }

    function signer(bytes32 h, uint8 v, bytes32 r, bytes32 s) external pure returns (address) {
        // ruleid: bvt-sol-raw-ecrecover
        return ecrecover(h, v, r, s);
    }
}

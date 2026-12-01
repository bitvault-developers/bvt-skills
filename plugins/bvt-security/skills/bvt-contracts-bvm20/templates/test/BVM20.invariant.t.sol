// SPDX-License-Identifier: MIT
// BVT invariant tests for a BVM20 (ERC-20 style) token. Foundry: `forge test --match-contract BVM20Invariant -vv`.
// Change the import and setUp() to your token. Run on a local copy or a fork; never with mainnet keys.
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {StdInvariant} from "forge-std/StdInvariant.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {ExampleBVM20} from "../src/ExampleBVM20.sol"; // CHANGE: your token

/// Random sequences of transfers, approvals and transferFroms between a fixed set of holders.
contract BVM20Handler is Test {
    IERC20 public immutable token;
    address[] internal actors;
    uint256 public calls;

    constructor(IERC20 token_, address[] memory actors_) {
        token = token_;
        actors = actors_;
    }

    function actorsList() external view returns (address[] memory) {
        return actors;
    }

    function transfer(uint256 fromSeed, uint256 toSeed, uint256 amount) external {
        address from = actors[fromSeed % actors.length];
        address to = actors[toSeed % actors.length];
        amount = bound(amount, 0, token.balanceOf(from));
        vm.prank(from);
        assertTrue(token.transfer(to, amount), "transfer returned false");
        calls++;
    }

    function approve(uint256 ownerSeed, uint256 spenderSeed, uint256 amount) external {
        address owner = actors[ownerSeed % actors.length];
        address spender = actors[spenderSeed % actors.length];
        vm.prank(owner);
        assertTrue(token.approve(spender, amount), "approve returned false");
        assertEq(token.allowance(owner, spender), amount, "allowance not set exactly");
        calls++;
    }

    function transferFrom(uint256 ownerSeed, uint256 spenderSeed, uint256 toSeed, uint256 amount) external {
        address owner = actors[ownerSeed % actors.length];
        address spender = actors[spenderSeed % actors.length];
        address to = actors[toSeed % actors.length];
        uint256 allowed = token.allowance(owner, spender);
        uint256 cap = allowed < token.balanceOf(owner) ? allowed : token.balanceOf(owner);
        amount = bound(amount, 0, cap);
        vm.prank(spender);
        assertTrue(token.transferFrom(owner, to, amount), "transferFrom returned false");
        if (allowed != type(uint256).max) {
            assertEq(token.allowance(owner, spender), allowed - amount, "allowance not reduced by the amount");
        }
        calls++;
    }

    function transferTooMuch(uint256 fromSeed, uint256 toSeed, uint256 extra) external {
        address from = actors[fromSeed % actors.length];
        address to = actors[toSeed % actors.length];
        uint256 amount = token.balanceOf(from) + bound(extra, 1, 1e30);
        vm.prank(from);
        vm.expectRevert();
        token.transfer(to, amount);
        calls++;
    }
}

contract BVM20InvariantTest is StdInvariant, Test {
    IERC20 internal token;
    BVM20Handler internal handler;
    address[] internal actors;
    uint256 internal startSupply;

    function setUp() public {
        ExampleBVM20 t = new ExampleBVM20(1_000_000_000 ether); // CHANGE: deploy your token the way production does
        token = IERC20(address(t));
        for (uint256 i = 0; i < 5; i++) {
            actors.push(makeAddr(string.concat("holder", vm.toString(i))));
        }
        uint256 share = token.balanceOf(address(this)) / actors.length;
        for (uint256 i = 0; i < actors.length; i++) {
            assertTrue(token.transfer(actors[i], share));
        }
        startSupply = token.totalSupply();
        handler = new BVM20Handler(token, actors);
        targetContract(address(handler));
    }

    /// Tokens are never created or destroyed by transfers.
    function invariant_supplyNeverChanges() public view {
        assertEq(token.totalSupply(), startSupply, "total supply changed during transfers");
    }

    /// Every token is somewhere: the holders plus this test account hold the whole supply.
    function invariant_balancesAddUpToSupply() public view {
        uint256 sum = token.balanceOf(address(this));
        for (uint256 i = 0; i < actors.length; i++) {
            sum += token.balanceOf(actors[i]);
        }
        assertEq(sum, token.totalSupply(), "balances do not add up to the total supply");
    }

    /// Nobody holds more than exists.
    function invariant_noBalanceAboveSupply() public view {
        for (uint256 i = 0; i < actors.length; i++) {
            assertLe(token.balanceOf(actors[i]), token.totalSupply(), "a balance is above the total supply");
        }
    }

    /// Plain unit checks that should always hold.
    function test_zeroTransferWorks() public {
        vm.prank(actors[0]);
        assertTrue(token.transfer(actors[1], 0));
    }

    function test_cannotSpendWithoutAllowance() public {
        vm.prank(actors[1]);
        vm.expectRevert();
        token.transferFrom(actors[0], actors[1], 1);
    }
}

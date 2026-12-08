// SPDX-License-Identifier: MIT
// Stand-in token so the template compiles. Replace it with your own BVM20 token in the test's setUp().
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract ExampleBVM20 is ERC20 {
    constructor(uint256 supply) ERC20("Example BVM20", "EXB") {
        _mint(msg.sender, supply);
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @dev TestToken - ERC20 token for testnet purposes
 * Can be minted by owner for testing
 */
contract TestToken is ERC20, Ownable {
    uint8 private _decimals;

    /**
     * @dev Sets the values for {name}, {symbol}, and {decimals}.
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        _decimals = decimals_;
    }

    /**
     * @dev Returns the number of decimals used to get its user representation.
     */
    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    /**
     * @dev Mint tokens to a specific address
     */
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    /**
     * @dev Faucet function - anyone can mint up to 1000 tokens at a time
     */
    function faucet(address to) external {
        _mint(to, 1000 * 10 ** decimals());
    }

    /**
     * @dev Burn tokens from a specific address
     */
    function burn(address from, uint256 amount) external onlyOwner {
        _burn(from, amount);
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract BadgeNFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _badgeIds;
    mapping(address => mapping(uint256 => bool)) public hasBadge; // user => badgeType => got

    event BadgeMinted(address indexed to, uint256 badgeType);

    constructor() ERC721("BattleBadge", "BBADGE") Ownable(msg.sender) {}

    function mintBadge(address to, uint256 badgeType) external onlyOwner {
        require(!hasBadge[to][badgeType], "Already has badge");
        _badgeIds.increment();
        uint256 newBadgeId = _badgeIds.current();
        _safeMint(to, newBadgeId);
        hasBadge[to][badgeType] = true;
        emit BadgeMinted(to, badgeType);
    }
}

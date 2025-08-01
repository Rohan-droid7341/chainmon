// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IBadgeNFT {
    function mintBadge(address to, uint256 badgeType) external;
}

contract CharacterNFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    struct Character {
        uint256 level;
        uint256 attackPower;
        uint256 battlesWon;
        uint256 battlesLost;
    }

    struct Battle {
        address playerA;
        address playerB;
        uint256 hpA;
        uint256 hpB;
        address turn; // Whose turn to attack
        bool active;
    }

    mapping(address => uint256) public ownerToTokenId;
    mapping(uint256 => Character) public tokenIdToCharacter;
    mapping(address => uint256) public inBattleWith; // player => battleId (0 if none)
    mapping(uint256 => Battle) public battles;
    uint256 public nextBattleId;

    IBadgeNFT public badgeNFT;

    uint256 constant public INITIAL_HP = 200;
    uint256 constant public HEAL_FEE = 0.00001 ether;
    uint256 constant public ATK_UPGRADE_FEE = 0.00001 ether;
    uint256 constant public ATK_UPGRADE_AMOUNT = 50;

    // Events
    event NFTMinted(address indexed to, uint256 tokenId);
    event BattleStarted(uint256 indexed battleId, address indexed playerA, address indexed playerB);
    event AttackMade(uint256 indexed battleId, address indexed attacker, address indexed defender, uint256 defenderHP);
    event BattleResult(uint256 indexed battleId, address winner, address loser, bool draw,
        uint256 winnerAttackPower, uint256 loserAttackPower);
    event Healed(address indexed player, uint256 indexed battleId);
    event BadgeMinted(address indexed player, uint256 badgeType);
    event AttackPowerUpgraded(address indexed player, uint256 indexed tokenId, uint256 newAttackPower);

    constructor(address _badgeNFT) ERC721("CharacterNFT", "CHARNFT") Ownable(msg.sender) {
        badgeNFT = IBadgeNFT(_badgeNFT);
    }

    function setBadgeNFT(address _badgeNFT) external onlyOwner {
        badgeNFT = IBadgeNFT(_badgeNFT);
    }

    // Mint character NFT with randomized initial attack power (50-60)
    function mintCharacter() external {
        require(ownerToTokenId[msg.sender] == 0, "Already owns character");
        _tokenIds.increment();
        uint256 newId = _tokenIds.current();
        _safeMint(msg.sender, newId);
        ownerToTokenId[msg.sender] = newId;

        // Pseudo-randomness to give attackPower between 50 and 60 inclusive
        uint256 randomness = uint256(keccak256(abi.encodePacked(block.timestamp, block.difficulty, msg.sender, newId))) % 11; // 0 to 10
        uint256 initialAttackPower = 50 + randomness;

        tokenIdToCharacter[newId] = Character(1, initialAttackPower, 0, 0);

        emit NFTMinted(msg.sender, newId);
    }

    function getCharacter(address player) external view returns (uint256 level, uint256 attackPower, uint256 battlesWon, uint256 battlesLost) {
        require(ownerToTokenId[player] != 0, "No character");
        uint256 id = ownerToTokenId[player];
        Character storage c = tokenIdToCharacter[id];
        return (c.level, c.attackPower, c.battlesWon, c.battlesLost);
    }

    function getCurrentBattle(address player) public view returns (uint256 battleId, Battle memory battle) {
        battleId = inBattleWith[player];
        battle = battles[battleId];
    }

    function startBattle(address opponent) external {
        require(msg.sender != opponent, "No self-battle");
        require(ownerToTokenId[msg.sender] != 0 && ownerToTokenId[opponent] != 0, "Both must have NFTs");
        require(inBattleWith[msg.sender] == 0 && inBattleWith[opponent] == 0, "Already in battle");
        nextBattleId++;
        uint256 battleId = nextBattleId;
        battles[battleId] = Battle({
            playerA: msg.sender,
            playerB: opponent,
            hpA: INITIAL_HP,
            hpB: INITIAL_HP,
            turn: msg.sender,
            active: true
        });
        inBattleWith[msg.sender] = battleId;
        inBattleWith[opponent] = battleId;
        emit BattleStarted(battleId, msg.sender, opponent);
    }

    function attack() external {
        uint256 battleId = inBattleWith[msg.sender];
        require(battleId != 0, "Not in battle");
        Battle storage b = battles[battleId];
        require(b.active, "Battle ended");
        require(b.turn == msg.sender, "Not your turn");
        address opponent = (b.playerA == msg.sender) ? b.playerB : b.playerA;
        require(inBattleWith[opponent] == battleId, "Opponent not in same battle");

        uint256 attackerId = ownerToTokenId[msg.sender];
        uint256 defenderId = ownerToTokenId[opponent];
        uint256 attackPower = tokenIdToCharacter[attackerId].attackPower;

        if (b.playerA == msg.sender) {
            if (b.hpB > attackPower) {
                b.hpB -= attackPower;
            } else {
                b.hpB = 0;
            }
            emit AttackMade(battleId, msg.sender, opponent, b.hpB);
        } else {
            if (b.hpA > attackPower) {
                b.hpA -= attackPower;
            } else {
                b.hpA = 0;
            }
            emit AttackMade(battleId, msg.sender, opponent, b.hpA);
        }

        // Check for battle end
        if (b.hpA == 0 && b.hpB == 0) {
            _settleBattle(battleId, address(0)); // Draw
        } else if (b.hpA == 0) {
            _settleBattle(battleId, b.playerB); // PlayerB wins
        } else if (b.hpB == 0) {
            _settleBattle(battleId, b.playerA); // PlayerA wins
        } else {
            // Switch turn
            b.turn = opponent;
        }
    }

    // Heals user back to full HP during battle for a fee
    function healDuringBattle() external payable {
        uint256 battleId = inBattleWith[msg.sender];
        require(battleId != 0, "Not in battle");
        Battle storage b = battles[battleId];
        require(b.active, "Battle ended");
        require(msg.value == HEAL_FEE, "Incorrect fee");

        if (b.playerA == msg.sender) {
            b.hpA = INITIAL_HP;
        } else if (b.playerB == msg.sender) {
            b.hpB = INITIAL_HP;
        } else {
            revert("Not a participant");
        }
        emit Healed(msg.sender, battleId);
    }

    // --- New Function: Pay to Upgrade Attack Power ---
    function upgradeAttackPower() external payable {
        require(ownerToTokenId[msg.sender] != 0, "No character");
        require(msg.value == ATK_UPGRADE_FEE, "Incorrect fee");

        uint256 charId = ownerToTokenId[msg.sender];
        tokenIdToCharacter[charId].attackPower += ATK_UPGRADE_AMOUNT;

        // Optional: badge mint/check for new threshold
        _mintBadgeIfThreshold(msg.sender, tokenIdToCharacter[charId].attackPower);

        emit AttackPowerUpgraded(msg.sender, charId, tokenIdToCharacter[charId].attackPower);
    }

    function _settleBattle(uint256 battleId, address winner) internal {
        Battle storage b = battles[battleId];
        address loser;
        bool draw = false;
        if (winner == address(0)) {
            draw = true;
        } else {
            loser = (b.playerA == winner) ? b.playerB : b.playerA;
        }

        if (!draw) {
            uint256 winnerId = ownerToTokenId[winner];
            tokenIdToCharacter[winnerId].level += 1;
            uint256 winHp = (winner == b.playerA) ? b.hpA : b.hpB;
            uint256 winAtkBonus = 5 + winHp / 20;
            tokenIdToCharacter[winnerId].attackPower += winAtkBonus;
            tokenIdToCharacter[winnerId].battlesWon += 1;

            uint256 loserId = ownerToTokenId[loser];
            if (tokenIdToCharacter[loserId].attackPower >= 5) {
                tokenIdToCharacter[loserId].attackPower -= 5;
            } else {
                tokenIdToCharacter[loserId].attackPower = 0;
            }
            tokenIdToCharacter[loserId].battlesLost += 1;

            _mintBadgeIfThreshold(winner, tokenIdToCharacter[winnerId].attackPower);
        }

        b.active = false;
        inBattleWith[b.playerA] = 0;
        inBattleWith[b.playerB] = 0;
        emit BattleResult(
            battleId,
            winner,
            loser,
            draw,
            winner != address(0) ? tokenIdToCharacter[ownerToTokenId[winner]].attackPower : 0,
            loser != address(0) ? tokenIdToCharacter[ownerToTokenId[loser]].attackPower : 0
        );
    }

    function _mintBadgeIfThreshold(address player, uint256 atk) internal {
        uint256[5] memory thresholds = [uint256(400),600,800,1000,1200];
        for (uint256 i = 0; i < thresholds.length; i++) {
            if (atk == thresholds[i]) {
                badgeNFT.mintBadge(player, i+1);
                emit BadgeMinted(player, i+1);
            }
        }
    }

    function mintBadgeNFT(address player, uint256 badgeType) external onlyOwner {
        badgeNFT.mintBadge(player, badgeType);
        emit BadgeMinted(player, badgeType);
    }

    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}

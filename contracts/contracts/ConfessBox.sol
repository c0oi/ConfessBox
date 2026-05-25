// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ConfessBox {
    struct Confession {
        bytes32 anonId;
        string confession;
        string tag;
        uint256 absolutions;
        uint256 createdAt;
    }

    Confession[] public confessions;
    mapping(uint256 => mapping(bytes32 => bool)) public hasAbsolved;

    function confess(string calldata confession, string calldata tag) external returns (uint256) {
        require(bytes(confession).length > 0, "Empty confession");
        bytes32 anonId = keccak256(abi.encodePacked(msg.sender, block.timestamp));
        uint256 id = confessions.length;
        confessions.push(Confession(anonId, confession, tag, 0, block.timestamp));
        return id;
    }

    function absolve(uint256 id) external {
        bytes32 anonId = keccak256(abi.encodePacked(msg.sender, block.number));
        require(!hasAbsolved[id][anonId], "Already absolved");
        hasAbsolved[id][anonId] = true;
        confessions[id].absolutions++;
    }

    function getRecent(uint256 count) external view returns (Confession[] memory) {
        uint256 total = confessions.length;
        uint256 n = count > total ? total : count;
        Confession[] memory result = new Confession[](n);
        for (uint256 i = 0; i < n; i++) result[i] = confessions[total - 1 - i];
        return result;
    }

    function totalConfessions() external view returns (uint256) { return confessions.length; }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract UserProfile {
    struct User {
        string name;
        string description;
        bool isInitialized;
    }

    mapping(address => User) public users;
    event ProfileCreated(address indexed user, string name);

    function createProfile(string calldata _name, string calldata _description) external {
        require(!users[msg.sender].isInitialized, "Profile already created.");
        require(bytes(_name).length > 0, "Name cannot be empty.");

        users[msg.sender] = User({
            name: _name,
            description: _description,
            isInitialized: true
        });

        emit ProfileCreated(msg.sender, _name);
    }

    function getUser(address _user) external view returns (User memory) {
        return users[_user];
    }
}
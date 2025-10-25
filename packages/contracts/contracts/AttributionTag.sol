// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AttributionTag
 * @notice Minimal proxy for attributing Comet interactions without PII
 * @dev Purely additive attribution system
 */
contract AttributionTag {
    event Attributed(
        bytes16 indexed tagId,
        address indexed msgSender,
        bytes32 indexed integrationId,
        string action,
        address market,
        uint256 value
    );

    bytes16 public immutable tagId;
    address public immutable target;

    constructor(bytes16 _tagId, address _target) {
        tagId = _tagId;
        target = _target;
    }

    fallback() external payable {
        address _target = target;
        assembly {
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(gas(), _target, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            switch result
            case 0 { revert(0, returndatasize()) }
            default { return(0, returndatasize()) }
        }
    }

    receive() external payable {
        // Handle ETH transfers
    }

    function emitAttribution(
        bytes32 integrationId,
        string calldata action,
        address market,
        uint256 value
    ) external {
        emit Attributed(tagId, msg.sender, integrationId, action, market, value);
    }
}

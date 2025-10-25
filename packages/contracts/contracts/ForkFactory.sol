// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./interfaces/ICometConfig.sol";

/**
 * @title ForkFactory
 * @notice Creates ephemeral Comet forks for testing and simulation
 * @dev Test-only contract, never deployed on mainnet
 */
contract ForkFactory is ICometConfig {
    event ForkCreated(
        address indexed cometCanonical,
        address indexed forkedComet,
        uint256 chainId,
        bytes32 salt,
        bytes32 commitHash
    );

    struct ForkInfo {
        address cometCanonical;
        address forkedComet;
        uint256 chainId;
        bytes32 salt;
        bytes32 commitHash;
        uint256 createdAt;
    }

    mapping(address => ForkInfo) public forks;
    address[] public allForks;

    function createFork(
        address cometCanonical,
        bytes32 salt
    ) external returns (address forkedComet) {
        require(cometCanonical != address(0), "Invalid canonical address");
        
        // Create minimal proxy of Comet
        bytes memory bytecode = abi.encodePacked(
            hex"3d602d80600a3d3981f3363d3d373d3d3d363d73",
            cometCanonical,
            hex"5af43d82803e903d91602b57fd5bf3"
        );
        
        bytes32 hash = keccak256(abi.encodePacked(bytecode, salt));
        forkedComet = address(uint160(uint256(hash)));
        
        // Deploy the proxy
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, bytecode)
            let size := 0x3d
            let end := add(ptr, size)
            for { let i := 0 } lt(i, size) { i := add(i, 0x20) } {
                mstore(add(end, i), mload(add(ptr, i)))
            }
            let success := create2(0, ptr, size, salt)
            if iszero(success) { revert(0, 0) }
        }
        
        // Store fork info
        forks[forkedComet] = ForkInfo({
            cometCanonical: cometCanonical,
            forkedComet: forkedComet,
            chainId: block.chainid,
            salt: salt,
            commitHash: bytes32(0), // Will be set by off-chain service
            createdAt: block.timestamp
        });
        
        allForks.push(forkedComet);
        
        emit ForkCreated(
            cometCanonical,
            forkedComet,
            block.chainid,
            salt,
            bytes32(0)
        );
        
        return forkedComet;
    }

    function configOf(address forkedComet) external view returns (CometConfigSnapshot memory) {
        require(forks[forkedComet].forkedComet != address(0), "Fork not found");
        
        // This would need to be implemented to read from the actual Comet contract
        // For now, returning empty struct as placeholder
        return CometConfigSnapshot({
            governor: address(0),
            pauseGuardian: address(0),
            baseToken: address(0),
            baseTokenPriceFeed: address(0),
            extensionDelegate: address(0),
            supplyKink: 0,
            supplyPerYearInterestRateSlopeLow: 0,
            supplyPerYearInterestRateSlopeHigh: 0,
            supplyPerYearInterestRateBase: 0,
            borrowKink: 0,
            borrowPerYearInterestRateSlopeLow: 0,
            borrowPerYearInterestRateSlopeHigh: 0,
            borrowPerYearInterestRateBase: 0,
            storeFrontPriceFactor: 0,
            trackingIndexScale: 0,
            baseTrackingBorrowSpeed: 0,
            baseTrackingSupplySpeed: 0,
            baseMinForRewards: 0,
            baseBorrowMin: 0,
            targetReserves: 0,
            assetConfigsCount: 0
        });
    }

    function getAllForks() external view returns (address[] memory) {
        return allForks;
    }

    function getForkInfo(address forkedComet) external view returns (ForkInfo memory) {
        require(forks[forkedComet].forkedComet != address(0), "Fork not found");
        return forks[forkedComet];
    }
}

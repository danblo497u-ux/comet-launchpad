// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ICometConfig
 * @notice Interface for Comet configuration snapshot
 */
interface ICometConfig {
    struct CometConfigSnapshot {
        address governor;
        address pauseGuardian;
        address baseToken;
        address baseTokenPriceFeed;
        address extensionDelegate;
        uint64 supplyKink;
        uint64 supplyPerYearInterestRateSlopeLow;
        uint64 supplyPerYearInterestRateSlopeHigh;
        uint64 supplyPerYearInterestRateBase;
        uint64 borrowKink;
        uint64 borrowPerYearInterestRateSlopeLow;
        uint64 borrowPerYearInterestRateSlopeHigh;
        uint64 borrowPerYearInterestRateBase;
        uint64 storeFrontPriceFactor;
        uint64 trackingIndexScale;
        uint64 baseTrackingBorrowSpeed;
        uint64 baseTrackingSupplySpeed;
        uint104 baseMinForRewards;
        uint104 baseBorrowMin;
        uint104 targetReserves;
        uint256 assetConfigsCount;
        mapping(address => bool) assetConfigs;
    }
}

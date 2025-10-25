// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VerificationManager
 * @notice Manages integration verification and attestations
 * @dev Production contract for holding verification rules and attestations
 */
contract VerificationManager {
    event ManifestSubmitted(
        address indexed sender,
        bytes32 indexed manifestIPFSHash,
        bytes32 indexed sourceHash,
        string rulesetVersion,
        bool pass
    );

    event AttestationAnchored(
        bytes32 indexed attestationHash,
        address indexed submitter,
        uint256 timestamp
    );

    struct VerificationAttestation {
        bytes32 manifestIPFSHash;
        bytes32 sourceHash;
        string rulesetVersion;
        bool pass;
        uint256 timestamp;
        address verifier;
        bytes signature;
    }

    mapping(bytes32 => VerificationAttestation) public attestations;
    mapping(address => bool) public authorizedVerifiers;
    address public owner;
    uint256 public attestationFee = 0.001 ether; // Small fee to deter spam

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyAuthorizedVerifier() {
        require(authorizedVerifiers[msg.sender], "Not authorized verifier");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedVerifiers[msg.sender] = true;
    }

    function submitManifest(
        bytes32 manifestIPFSHash,
        bytes32 sourceHash,
        string calldata rulesetVersion,
        bool pass,
        bytes calldata signature
    ) external returns (bytes memory attestation) {
        require(manifestIPFSHash != bytes32(0), "Invalid manifest hash");
        require(sourceHash != bytes32(0), "Invalid source hash");
        
        bytes32 attestationHash = keccak256(
            abi.encodePacked(manifestIPFSHash, sourceHash, rulesetVersion, pass, block.timestamp)
        );
        
        attestations[attestationHash] = VerificationAttestation({
            manifestIPFSHash: manifestIPFSHash,
            sourceHash: sourceHash,
            rulesetVersion: rulesetVersion,
            pass: pass,
            timestamp: block.timestamp,
            verifier: msg.sender,
            signature: signature
        });
        
        emit ManifestSubmitted(
            msg.sender,
            manifestIPFSHash,
            sourceHash,
            rulesetVersion,
            pass
        );
        
        return abi.encode(attestationHash, attestation);
    }

    function anchor(bytes calldata attestation) external payable {
        require(msg.value >= attestationFee, "Insufficient fee");
        
        (bytes32 attestationHash, bytes memory attestationData) = abi.decode(attestation, (bytes32, bytes));
        require(attestations[attestationHash].timestamp > 0, "Attestation not found");
        
        emit AttestationAnchored(attestationHash, msg.sender, block.timestamp);
        
        // Refund excess fee
        if (msg.value > attestationFee) {
            payable(msg.sender).transfer(msg.value - attestationFee);
        }
    }

    function addAuthorizedVerifier(address verifier) external onlyOwner {
        authorizedVerifiers[verifier] = true;
    }

    function removeAuthorizedVerifier(address verifier) external onlyOwner {
        authorizedVerifiers[verifier] = false;
    }

    function setAttestationFee(uint256 newFee) external onlyOwner {
        attestationFee = newFee;
    }

    function withdrawFees() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }

    function getAttestation(bytes32 attestationHash) external view returns (VerificationAttestation memory) {
        return attestations[attestationHash];
    }
}

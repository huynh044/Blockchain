// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DigitalNotary {
    enum DocumentStatus { Pending, Notarized, Rejected }

    struct Document {
        string docHash;
        address owner;
        uint256 timestamp;
        address notary;
        DocumentStatus status;
        uint256 version;
        string previousVersionHash;
    }

    mapping(string => Document) public documents;
    mapping(address => bool) public notaries;
    string[] public allDocHashes;

    event DocumentUploaded(string indexed docHash, address indexed owner, uint256 timestamp);
    event DocumentNotarized(string indexed docHash, address indexed notary, DocumentStatus status, uint256 timestamp);
    event DocumentUpdated(string indexed oldHash, string indexed newHash, uint256 version);
    event NotaryAdded(address indexed notary);
    event NotaryRemoved(address indexed notary);

    modifier onlyNotary() {
        require(notaries[msg.sender], "Only notary can perform this action");
        _;
    }

    constructor() {
        // Contract deployer is the first notary
        notaries[msg.sender] = true;
        emit NotaryAdded(msg.sender);
    }

    function addNotary(address _notary) public onlyNotary {
        require(!notaries[_notary], "Already a notary");
        notaries[_notary] = true;
        emit NotaryAdded(_notary);
    }
    
    function removeNotary(address _notary) public onlyNotary {
        require(notaries[_notary], "Not a notary");
        require(msg.sender != _notary, "Cannot remove yourself");
        notaries[_notary] = false;
        emit NotaryRemoved(_notary);
    }

    function uploadDocument(string memory _docHash) public {
        require(documents[_docHash].timestamp == 0, "Document already exists");

        documents[_docHash] = Document({
            docHash: _docHash,
            owner: msg.sender,
            timestamp: block.timestamp,
            notary: address(0),
            status: DocumentStatus.Pending,
            version: 1,
            previousVersionHash: ""
        });

        allDocHashes.push(_docHash);

        emit DocumentUploaded(_docHash, msg.sender, block.timestamp);
    }

    function notarizeDocument(string memory _docHash, bool _approve) public onlyNotary {
        require(documents[_docHash].timestamp != 0, "Document does not exist");
        require(documents[_docHash].status == DocumentStatus.Pending, "Document already processed");

        documents[_docHash].notary = msg.sender;
        documents[_docHash].status = _approve ? DocumentStatus.Notarized : DocumentStatus.Rejected;
        documents[_docHash].timestamp = block.timestamp;

        emit DocumentNotarized(_docHash, msg.sender, documents[_docHash].status, block.timestamp);
    }

    function updateDocument(string memory _oldHash, string memory _newHash) public {
        require(documents[_oldHash].timestamp != 0, "Old document does not exist");
        require(documents[_oldHash].owner == msg.sender, "Only owner can update");
        require(documents[_newHash].timestamp == 0, "New document already exists");

        uint256 newVersion = documents[_oldHash].version + 1;

        documents[_newHash] = Document({
            docHash: _newHash,
            owner: msg.sender,
            timestamp: block.timestamp,
            notary: address(0),
            status: DocumentStatus.Pending,
            version: newVersion,
            previousVersionHash: _oldHash
        });

        allDocHashes.push(_newHash);

        emit DocumentUpdated(_oldHash, _newHash, newVersion);
        emit DocumentUploaded(_newHash, msg.sender, block.timestamp);
    }

    function getDocument(string memory _docHash) public view returns (Document memory) {
        require(documents[_docHash].timestamp != 0, "Document does not exist");
        return documents[_docHash];
    }

    function getAllDocumentHashes() public view returns (string[] memory) {
        return allDocHashes;
    }
}

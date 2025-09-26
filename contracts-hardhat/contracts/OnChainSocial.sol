// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract OnChainSocial {
    uint256 public postCount;
    uint256 public commentCount;

    struct Post {
        uint256 id;
        address author;
        string contentHash; // IPFS/Arweave hash or plain text
        uint256 timestamp;
        uint256 tipAmount; // total tips received (in wei or token units)
        uint256 likeCount;
    }

    struct Comment {
        uint256 id;
        uint256 postId;
        address author;
        string contentHash;
        uint256 timestamp;
    }

    mapping(uint256 => Post) public posts;
    mapping(uint256 => Comment[]) public postComments;
    mapping(uint256 => mapping(address => bool)) public liked; // postId -> user -> liked
    mapping(address => uint256) public reputation;

    event PostCreated(uint256 indexed postId, address indexed author, string contentHash);
    event CommentAdded(uint256 indexed postId, uint256 indexed commentId, address indexed author, string contentHash);
    event Liked(uint256 indexed postId, address indexed user);
    event Tipped(uint256 indexed postId, address indexed tipper, uint256 amount);

    function createPost(string calldata contentHash) external {
        postCount++;
        posts[postCount] = Post({
            id: postCount,
            author: msg.sender,
            contentHash: contentHash,
            timestamp: block.timestamp,
            tipAmount: 0,
            likeCount: 0
        });
        emit PostCreated(postCount, msg.sender, contentHash);
    }

    function addComment(uint256 postId, string calldata contentHash) external {
        require(postId > 0 && postId <= postCount, "Invalid post");
        commentCount++;
        postComments[postId].push(Comment({
            id: commentCount,
            postId: postId,
            author: msg.sender,
            contentHash: contentHash,
            timestamp: block.timestamp
        }));
        emit CommentAdded(postId, commentCount, msg.sender, contentHash);
    }

    function likePost(uint256 postId) external {
        require(postId > 0 && postId <= postCount, "Invalid post");
        require(!liked[postId][msg.sender], "Already liked");
        liked[postId][msg.sender] = true;
        posts[postId].likeCount += 1;
        reputation[posts[postId].author] += 1;
        emit Liked(postId, msg.sender);
    }

    function tipPost(uint256 postId) external payable {
        require(postId > 0 && postId <= postCount, "Invalid post");
        require(msg.value > 0, "No tip");
        posts[postId].tipAmount += msg.value;
        address payable recipient = payable(posts[postId].author);
        recipient.transfer(msg.value);
        reputation[posts[postId].author] += msg.value;
        emit Tipped(postId, msg.sender, msg.value);
    }

    function tipPostERC20(uint256 postId, address token, uint256 amount) external {
        require(postId > 0 && postId <= postCount, "Invalid post");
        require(amount > 0, "No tip");
        IERC20(token).transferFrom(msg.sender, posts[postId].author, amount);
        reputation[posts[postId].author] += amount;
        emit Tipped(postId, msg.sender, amount);
    }

    // read helpers (public getters are available) -- small helpers
    function getPostComments(uint256 postId) external view returns (Comment[] memory) {
        return postComments[postId];
    }
}
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OnChainSocial", function () {
  let social, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("OnChainSocial");
    social = await Factory.deploy();
    await social.deployed();
  });

  it("creates a post", async function () {
    await social.connect(addr1).createPost("QmHash1");
    const post = await social.posts(1);
    expect(post.author).to.equal(addr1.address);
    expect(post.contentHash).to.equal("QmHash1");
  });

  it("likes and prevents double like", async function () {
    await social.connect(addr1).createPost("QmHash1");
    await social.connect(addr2).likePost(1);
    const p = await social.posts(1);
    expect(p.likeCount).to.equal(1);
    await expect(social.connect(addr2).likePost(1)).to.be.revertedWith("Already liked");
  });

  it("tips with native token", async function () {
    await social.connect(addr1).createPost("QmHash1");
    const before = await ethers.provider.getBalance(addr1.address);
    const tx = await social.connect(addr2).tipPost(1, { value: ethers.utils.parseEther("0.01") });
    await tx.wait();
    const after = await ethers.provider.getBalance(addr1.address);
    expect(after).to.be.above(before);
  });
});
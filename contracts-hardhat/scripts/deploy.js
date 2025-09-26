async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  const OnChainSocial = await ethers.getContractFactory("OnChainSocial");
  const instance = await OnChainSocial.deploy();
  await instance.deployed();
  console.log("OnChainSocial deployed to:", instance.address);
}

main().catch((e) => { console.error(e); process.exit(1); });
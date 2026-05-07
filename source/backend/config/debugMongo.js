import dns from "dns/promises";

async function debugDNS() {
  try {
    console.log("Testing DNS resolveSrv...\n");

    const records = await dns.resolveSrv("_mongodb._tcp.chatappcluster.0y53g7b.mongodb.net");

    console.log("SRV Records found:");
    console.log(records);

  } catch (error) {
    console.log("DNS SRV query failed!");
    console.log(error);
  }
}

debugDNS();

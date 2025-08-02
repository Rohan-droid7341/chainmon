import { NextResponse } from 'next/server';
import { Readable } from 'stream';
import pinataSDK from '@pinata/sdk';

const pinata = new pinataSDK({ pinataJWTKey: process.env.PINATA_JWT });

// This function handles the POST request to upload data
export async function POST(request) {
  try {
    const { name, level } = await request.json();

    if (!name || !level) {
      return NextResponse.json({ success: false, message: 'Missing name or level' }, { status: 400 });
    }

    // 1. Create the JSON metadata for the NFT
    const metadata = {
      name: `${name}'s Chainmon`,
      description: `A level ${level} Chainmon ready for battle.`,
      image: "https://dweb.link/ipfs/bafybeicvstn5ckx3k5i2j4k2y2of2625oasq23yvbhf2ax5w5vmis5wkea", // A placeholder image
      attributes: [
        {
          trait_type: "Level",
          value: level
        },
        {
          trait_type: "Name",
          value: name
        }
      ]
    };

    // 2. Upload the JSON to Pinata (IPFS)
    const options = {
      pinataMetadata: {
        name: `${name}-Lvl${level}-Metadata`,
      },
    };
    
    // Create a readable stream from the JSON object
    const stream = Readable.from(JSON.stringify(metadata));
    const result = await pinata.pinFileToIPFS(stream, options);

    // 3. Return the IPFS hash (CID) to the frontend
    return NextResponse.json({ success: true, ipfsHash: result.IpfsHash }, { status: 200 });

  } catch (error) {
    console.error("Pinata upload error:", error);
    return NextResponse.json({ success: false, message: 'Server upload failed' }, { status: 500 });
  }
}
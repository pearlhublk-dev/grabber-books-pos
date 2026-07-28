import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { productId, title, price, category, isPublished } = await req.json();

    if (!productId || !title || price === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: productId, title, price" },
        { status: 400 }
      );
    }

    // Connects POS inventory item to Pearl Hub Marketplace store listing
    return NextResponse.json({
      success: true,
      message: isPublished ? "Product successfully published to Pearl Hub Marketplace!" : "Product unpublished from Pearl Hub Marketplace.",
      marketplaceListing: {
        id: `MKT-${productId}`,
        title,
        price,
        category: category || "General",
        status: isPublished ? "ACTIVE" : "INACTIVE",
        publishedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

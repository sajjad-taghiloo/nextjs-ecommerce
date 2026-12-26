
import { requireApiAdmin } from "@/lib/auth";
import { getInventoryList } from "@/lib/inventory";

export async function GET(request) {
  const { response } = await requireApiAdmin();

  if (response) {
    return response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const inventory = await getInventoryList({
      search,
      category,
    });

    return Response.json({
      success: true,
      data: inventory,
      count: inventory.length,
    });
  } catch (error) {
    console.error("GET /api/admin/inventory error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch inventory",
      },
      { status: 500 }
    );
  }
}

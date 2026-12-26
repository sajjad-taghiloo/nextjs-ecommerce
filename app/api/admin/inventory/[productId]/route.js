
import { requireApiAdmin } from "@/lib/auth";
import { changeProductStock } from "@/lib/inventory";

export async function PATCH(request, { params }) {
  const { user, response } = await requireApiAdmin();

  if (response) {
    return response;
  }

  try {
    const { productId } = await params;
    const parsedProductId = Number(productId);

    if (
      !Number.isSafeInteger(parsedProductId) ||
      parsedProductId <= 0
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid product ID",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const { movementType, quantity, note } = body;

    const allowedTypes = ["IN", "OUT", "ADJUSTMENT"];

    if (!allowedTypes.includes(movementType)) {
      return Response.json(
        {
          success: false,
          error: "Invalid movement type",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 0 ||
      (movementType !== "ADJUSTMENT" && quantity <= 0)
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid quantity",
        },
        { status: 400 }
      );
    }

    if (
      note !== undefined &&
      note !== null &&
      typeof note !== "string"
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid note",
        },
        { status: 400 }
      );
    }

    const result = await changeProductStock({
      productId: parsedProductId,
      movementType,
      quantity,
      note: note?.trim() || null,
      userId: user.id,
    });

    return Response.json({
      success: true,
      message: "Inventory updated successfully",
      data: result,
    });
  } catch (error) {
    console.error("PATCH /api/admin/inventory/[productId] error:", error);

    return Response.json(
      {
        success: false,
        error: error.message || "Failed to update inventory",
      },
      {
        status: error.status || 500,
      }
    );
  }
}

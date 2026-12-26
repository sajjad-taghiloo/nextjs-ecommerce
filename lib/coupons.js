export function normalizeCouponCode(code) {
  return typeof code === "string"
    ? code.trim().toUpperCase()
    : "";
}

export function formatCoupon(row) {
  return {
    id: row.id,
    code: row.code,
    description: row.description,
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrderAmount: Number(row.min_order_amount),
    maxDiscountAmount:
      row.max_discount_amount === null
        ? null
        : Number(row.max_discount_amount),
    usageLimit: row.usage_limit,
    usageLimitPerUser: row.usage_limit_per_user,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function validateCoupon(data) {
  const code = normalizeCouponCode(data.code);
  const discountValue = Number(data.discountValue);
  const minOrderAmount = Number(data.minOrderAmount ?? 0);

  const maxDiscountAmount =
    data.maxDiscountAmount == null
      ? null
      : Number(data.maxDiscountAmount);

  const usageLimit =
    data.usageLimit == null ? null : Number(data.usageLimit);

  const usageLimitPerUser = Number(
    data.usageLimitPerUser ?? 1
  );

  const startsAt = data.startsAt
    ? new Date(data.startsAt)
    : new Date();

  const expiresAt = data.expiresAt
    ? new Date(data.expiresAt)
    : null;

  if (!/^[A-Z0-9_-]{3,50}$/.test(code)) {
    return { error: "کد تخفیف باید بین ۳ تا ۵۰ کاراکتر مجاز باشد." };
  }

  if (!["percentage", "fixed"].includes(data.discountType)) {
    return { error: "نوع تخفیف نامعتبر است." };
  }

  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return { error: "مقدار تخفیف باید بیشتر از صفر باشد." };
  }

  if (
    data.discountType === "percentage" &&
    discountValue > 100
  ) {
    return { error: "درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد." };
  }

  if (!Number.isFinite(minOrderAmount) || minOrderAmount < 0) {
    return { error: "حداقل مبلغ سفارش نامعتبر است." };
  }

  if (
    maxDiscountAmount !== null &&
    (!Number.isFinite(maxDiscountAmount) ||
      maxDiscountAmount <= 0)
  ) {
    return { error: "حداکثر مبلغ تخفیف نامعتبر است." };
  }

  if (
    usageLimit !== null &&
    (!Number.isInteger(usageLimit) || usageLimit <= 0)
  ) {
    return { error: "محدودیت استفاده نامعتبر است." };
  }

  if (
    !Number.isInteger(usageLimitPerUser) ||
    usageLimitPerUser <= 0
  ) {
    return { error: "محدودیت استفاده هر کاربر نامعتبر است." };
  }

  if (
    Number.isNaN(startsAt.getTime()) ||
    (expiresAt &&
      (Number.isNaN(expiresAt.getTime()) ||
        expiresAt <= startsAt))
  ) {
    return { error: "بازه زمانی کوپن نامعتبر است." };
  }

  if (
    data.isActive !== undefined &&
    typeof data.isActive !== "boolean"
  ) {
    return { error: "وضعیت کوپن نامعتبر است." };
  }

  return {
    value: {
      code,
      description:
        typeof data.description === "string"
          ? data.description.trim() || null
          : null,
      discountType: data.discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      usageLimit,
      usageLimitPerUser,
      startsAt,
      expiresAt,
      isActive: data.isActive ?? true,
    },
  };
}

export function calculateCouponDiscount(coupon, subtotal) {
  const subtotalCents = Math.round(subtotal * 100);

  let discountCents;

  if (coupon.discountType === "percentage") {
    discountCents = Math.round(
      subtotalCents * (coupon.discountValue / 100)
    );

    if (coupon.maxDiscountAmount !== null) {
      const maxCents = Math.round(
        coupon.maxDiscountAmount * 100
      );

      discountCents = Math.min(discountCents, maxCents);
    }
  } else {
    discountCents = Math.round(coupon.discountValue * 100);
  }

  discountCents = Math.min(discountCents, subtotalCents);

  return discountCents / 100;
}
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "ecoplantix";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "organic";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "shared";

-- CreateEnum
CREATE TYPE "shared"."Role" AS ENUM ('CUSTOMER', 'PHARMACIST', 'ADMIN');

-- CreateEnum
CREATE TYPE "organic"."StockStatus" AS ENUM ('IN_STOCK', 'PRE_LAUNCH', 'OUT_OF_STOCK');

-- CreateEnum
CREATE TYPE "ecoplantix"."MedicineStockStatus" AS ENUM ('IN_STOCK', 'PRE_LAUNCH', 'OUT_OF_STOCK');

-- CreateTable
CREATE TABLE "shared"."User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "shared"."Role" NOT NULL DEFAULT 'CUSTOMER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared"."Address" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'India',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared"."Membership" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "discountPct" INTEGER NOT NULL DEFAULT 15,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared"."UserMembership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "UserMembership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared"."Coupon" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "discountType" TEXT NOT NULL,
    "discountValue" INTEGER NOT NULL,
    "minOrderPaise" INTEGER NOT NULL DEFAULT 0,
    "maxDiscountPaise" INTEGER,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3),
    "usageLimit" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared"."Payment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "razorpayOrderId" TEXT NOT NULL,
    "razorpayPaymentId" TEXT,
    "razorpaySignature" TEXT,
    "amountPaise" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."OrganicProduct" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "stockStatus" "organic"."StockStatus" NOT NULL DEFAULT 'PRE_LAUNCH',
    "concernTags" TEXT[],
    "labReportUrl" TEXT,
    "farmDetails" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganicProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "weightLabel" TEXT NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "memberPricePaise" INTEGER,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."OrganicCart" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "couponCode" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganicCart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."OrganicCartItem" (
    "id" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "OrganicCartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."OrganicOrder" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "subtotalPaise" INTEGER NOT NULL,
    "discountPaise" INTEGER NOT NULL DEFAULT 0,
    "shippingPaise" INTEGER NOT NULL DEFAULT 0,
    "totalPaise" INTEGER NOT NULL,
    "couponCode" TEXT,
    "shippingAddressId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrganicOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organic"."OrganicOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,

    CONSTRAINT "OrganicOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."Medicine" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "requiresPrescription" BOOLEAN NOT NULL DEFAULT false,
    "stockStatus" "ecoplantix"."MedicineStockStatus" NOT NULL DEFAULT 'PRE_LAUNCH',
    "pricePaise" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Medicine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."MedicineBatch" (
    "id" TEXT NOT NULL,
    "medicineId" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "mfdDate" TIMESTAMP(3) NOT NULL,
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "stockQuantity" INTEGER NOT NULL,

    CONSTRAINT "MedicineBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."Prescription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "reviewedBy" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Prescription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."EcoplantixOrder" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "prescriptionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "subtotalPaise" INTEGER NOT NULL,
    "discountPaise" INTEGER NOT NULL DEFAULT 0,
    "shippingPaise" INTEGER NOT NULL DEFAULT 0,
    "totalPaise" INTEGER NOT NULL,
    "shippingAddressId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EcoplantixOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."EcoplantixOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "medicineId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,

    CONSTRAINT "EcoplantixOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ecoplantix"."EcoplantixOrderBatch" (
    "id" TEXT NOT NULL,
    "orderItemId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "EcoplantixOrderBatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "shared"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Coupon_code_key" ON "shared"."Coupon"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_razorpayOrderId_key" ON "shared"."Payment"("razorpayOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "organic"."Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "organic"."ProductVariant"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "OrganicCart_userId_key" ON "organic"."OrganicCart"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "OrganicCartItem_cartId_variantId_key" ON "organic"."OrganicCartItem"("cartId", "variantId");

-- CreateIndex
CREATE INDEX "MedicineBatch_medicineId_expiryDate_idx" ON "ecoplantix"."MedicineBatch"("medicineId", "expiryDate");

-- AddForeignKey
ALTER TABLE "shared"."Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared"."UserMembership" ADD CONSTRAINT "UserMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared"."UserMembership" ADD CONSTRAINT "UserMembership_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "shared"."Membership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicProduct" ADD CONSTRAINT "OrganicProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "organic"."Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "organic"."OrganicProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicCart" ADD CONSTRAINT "OrganicCart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicCartItem" ADD CONSTRAINT "OrganicCartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "organic"."OrganicCart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicCartItem" ADD CONSTRAINT "OrganicCartItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "organic"."ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicOrder" ADD CONSTRAINT "OrganicOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicOrderItem" ADD CONSTRAINT "OrganicOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "organic"."OrganicOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organic"."OrganicOrderItem" ADD CONSTRAINT "OrganicOrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "organic"."ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."MedicineBatch" ADD CONSTRAINT "MedicineBatch_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "ecoplantix"."Medicine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."Prescription" ADD CONSTRAINT "Prescription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrder" ADD CONSTRAINT "EcoplantixOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrder" ADD CONSTRAINT "EcoplantixOrder_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "ecoplantix"."Prescription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrderItem" ADD CONSTRAINT "EcoplantixOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ecoplantix"."EcoplantixOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrderItem" ADD CONSTRAINT "EcoplantixOrderItem_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "ecoplantix"."Medicine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrderBatch" ADD CONSTRAINT "EcoplantixOrderBatch_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "ecoplantix"."EcoplantixOrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoplantix"."EcoplantixOrderBatch" ADD CONSTRAINT "EcoplantixOrderBatch_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ecoplantix"."MedicineBatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

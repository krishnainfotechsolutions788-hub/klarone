-- AlterTable: Add missing Category.imageUrl column from schema drift
ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT;

-- AlterTable: Align Better Auth updatedAt defaults with Prisma @updatedAt
ALTER TABLE "account" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "session" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "verification" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable: Collections (missing from prior migrations)
CREATE TABLE IF NOT EXISTS "Collection" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "bannerImage" TEXT,
    "rules" JSONB,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "CollectionProduct" (
    "collectionId" INTEGER NOT NULL,
    "productId" BIGINT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectionProduct_pkey" PRIMARY KEY ("collectionId","productId")
);

CREATE TABLE IF NOT EXISTS "CollectionVariant" (
    "collectionId" INTEGER NOT NULL,
    "productVariantId" BIGINT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectionVariant_pkey" PRIMARY KEY ("collectionId","productVariantId")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Collection_slug_key" ON "Collection"("slug");
CREATE INDEX IF NOT EXISTS "Collection_status_idx" ON "Collection"("status");
CREATE INDEX IF NOT EXISTS "CollectionProduct_collectionId_idx" ON "CollectionProduct"("collectionId");
CREATE INDEX IF NOT EXISTS "CollectionProduct_productId_idx" ON "CollectionProduct"("productId");
CREATE INDEX IF NOT EXISTS "CollectionVariant_collectionId_idx" ON "CollectionVariant"("collectionId");
CREATE INDEX IF NOT EXISTS "CollectionVariant_productVariantId_idx" ON "CollectionVariant"("productVariantId");

-- AddForeignKey (idempotent)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CollectionProduct_collectionId_fkey') THEN
        ALTER TABLE "CollectionProduct"
            ADD CONSTRAINT "CollectionProduct_collectionId_fkey"
            FOREIGN KEY ("collectionId") REFERENCES "Collection"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CollectionProduct_productId_fkey') THEN
        ALTER TABLE "CollectionProduct"
            ADD CONSTRAINT "CollectionProduct_productId_fkey"
            FOREIGN KEY ("productId") REFERENCES "Product"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CollectionVariant_collectionId_fkey') THEN
        ALTER TABLE "CollectionVariant"
            ADD CONSTRAINT "CollectionVariant_collectionId_fkey"
            FOREIGN KEY ("collectionId") REFERENCES "Collection"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CollectionVariant_productVariantId_fkey') THEN
        ALTER TABLE "CollectionVariant"
            ADD CONSTRAINT "CollectionVariant_productVariantId_fkey"
            FOREIGN KEY ("productVariantId") REFERENCES "ProductVariant"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable
CREATE TABLE "node_categories" (
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "node_categories_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "node_definitions" (
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT NOT NULL,
    "isTrigger" BOOLEAN NOT NULL DEFAULT false,
    "availability" TEXT NOT NULL DEFAULT 'active',
    "badge" TEXT,
    "defaultParams" JSONB NOT NULL DEFAULT '{}',
    "fields" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "category_slug" TEXT NOT NULL,

    CONSTRAINT "node_definitions_pkey" PRIMARY KEY ("type")
);

-- CreateIndex
CREATE UNIQUE INDEX "node_categories_name_key" ON "node_categories"("name");

-- CreateIndex
CREATE INDEX "node_definitions_category_slug_idx" ON "node_definitions"("category_slug");

-- AddForeignKey
ALTER TABLE "node_definitions" ADD CONSTRAINT "node_definitions_category_slug_fkey" FOREIGN KEY ("category_slug") REFERENCES "node_categories"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;

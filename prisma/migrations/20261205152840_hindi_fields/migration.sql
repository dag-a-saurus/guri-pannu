-- AlterTable
ALTER TABLE "business_settings" ADD COLUMN     "address_hi" TEXT,
ADD COLUMN     "business_hours_hi" VARCHAR(250),
ADD COLUMN     "tagline_hi" VARCHAR(300);

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "category_name_hi" VARCHAR(160),
ADD COLUMN     "description_hi" TEXT;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "description_hi" TEXT,
ADD COLUMN     "product_name_hi" VARCHAR(250);

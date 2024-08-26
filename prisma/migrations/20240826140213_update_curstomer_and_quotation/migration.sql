/*
  Warnings:

  - You are about to drop the column `discount` on the `quotationitem` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `quotationitem` table. All the data in the column will be lost.
  - Added the required column `dealer_id` to the `Quotation` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `Accessory_accessory_brand_id_fkey` ON `accessory`;

-- DropIndex
DROP INDEX `Compatibility_accessory_id_fkey` ON `compatibility`;

-- DropIndex
DROP INDEX `Compatibility_machine_id_fkey` ON `compatibility`;

-- DropIndex
DROP INDEX `Machine_machine_brand_id_fkey` ON `machine`;

-- DropIndex
DROP INDEX `Program_program_brand_id_fkey` ON `program`;

-- DropIndex
DROP INDEX `Quotation_customer_id_fkey` ON `quotation`;

-- DropIndex
DROP INDEX `QuotationItem_accessory_id_fkey` ON `quotationitem`;

-- DropIndex
DROP INDEX `QuotationItem_machine_id_fkey` ON `quotationitem`;

-- DropIndex
DROP INDEX `QuotationItem_program_id_fkey` ON `quotationitem`;

-- DropIndex
DROP INDEX `QuotationItem_quotation_number_fkey` ON `quotationitem`;

-- AlterTable
ALTER TABLE `customer` ADD COLUMN `alt_email` VARCHAR(40) NULL;

-- AlterTable
ALTER TABLE `dealer` ADD COLUMN `company` VARCHAR(40) NULL,
    ADD COLUMN `municipality` VARCHAR(40) NULL,
    ADD COLUMN `other` VARCHAR(255) NULL,
    ADD COLUMN `province` VARCHAR(40) NULL;

-- AlterTable
ALTER TABLE `quotation` ADD COLUMN `carriage_price` INTEGER NULL,
    ADD COLUMN `dealer_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `quotationitem` DROP COLUMN `discount`,
    DROP COLUMN `price`;

-- AddForeignKey
ALTER TABLE `Machine` ADD CONSTRAINT `Machine_machine_brand_id_fkey` FOREIGN KEY (`machine_brand_id`) REFERENCES `MachineBrand`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Accessory` ADD CONSTRAINT `Accessory_accessory_brand_id_fkey` FOREIGN KEY (`accessory_brand_id`) REFERENCES `AccessoryBrand`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Compatibility` ADD CONSTRAINT `Compatibility_machine_id_fkey` FOREIGN KEY (`machine_id`) REFERENCES `Machine`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Compatibility` ADD CONSTRAINT `Compatibility_accessory_id_fkey` FOREIGN KEY (`accessory_id`) REFERENCES `Accessory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Program` ADD CONSTRAINT `Program_program_brand_id_fkey` FOREIGN KEY (`program_brand_id`) REFERENCES `ProgramBrand`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quotation` ADD CONSTRAINT `Quotation_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quotation` ADD CONSTRAINT `Quotation_dealer_id_fkey` FOREIGN KEY (`dealer_id`) REFERENCES `Dealer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuotationItem` ADD CONSTRAINT `QuotationItem_quotation_number_fkey` FOREIGN KEY (`quotation_number`) REFERENCES `Quotation`(`number`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuotationItem` ADD CONSTRAINT `QuotationItem_machine_id_fkey` FOREIGN KEY (`machine_id`) REFERENCES `Machine`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuotationItem` ADD CONSTRAINT `QuotationItem_accessory_id_fkey` FOREIGN KEY (`accessory_id`) REFERENCES `Accessory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuotationItem` ADD CONSTRAINT `QuotationItem_program_id_fkey` FOREIGN KEY (`program_id`) REFERENCES `Program`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuotationFile` ADD CONSTRAINT `QuotationFile_quotation_number_fkey` FOREIGN KEY (`quotation_number`) REFERENCES `Quotation`(`number`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `Role`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Permission` ADD CONSTRAINT `Permission_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `Role`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Permission` ADD CONSTRAINT `Permission_app_function_id_fkey` FOREIGN KEY (`app_function_id`) REFERENCES `AppFunction`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductImage` ADD CONSTRAINT `ProductImage_machine_id_fkey` FOREIGN KEY (`machine_id`) REFERENCES `Machine`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductImage` ADD CONSTRAINT `ProductImage_accessory_id_fkey` FOREIGN KEY (`accessory_id`) REFERENCES `Accessory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductImage` ADD CONSTRAINT `ProductImage_program_id_fkey` FOREIGN KEY (`program_id`) REFERENCES `Program`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

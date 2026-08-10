/*
  Warnings:

  - You are about to drop the column `infosource` on the `Events` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Events" DROP COLUMN "infosource",
ADD COLUMN     "gains" TEXT[],
ADD COLUMN     "organization" TEXT,
ADD COLUMN     "speakers" TEXT[],
ADD COLUMN     "tags" TEXT[];

-- Add telegram fields to User model
ALTER TABLE "User" ADD COLUMN "telegramId" TEXT;
ALTER TABLE "User" ADD COLUMN "telegramLinkToken" TEXT;
ALTER TABLE "User" ADD CONSTRAINT "User_telegramId_key" UNIQUE ("telegramId");

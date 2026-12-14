-- AlterTable
ALTER TABLE "MusicHistory" ADD COLUMN     "channelTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "thumbnailUrl" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "AppSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "YoutubeSearchUsage" (
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YoutubeSearchUsage_pkey" PRIMARY KEY ("day")
);

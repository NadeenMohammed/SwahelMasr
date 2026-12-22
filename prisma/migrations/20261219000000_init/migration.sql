-- CreateTable
CREATE TABLE `Admin` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `role` ENUM('SUPER_ADMIN', 'ADMIN', 'EDITOR') NOT NULL DEFAULT 'ADMIN',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastLoginAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Admin_email_key`(`email`),
    INDEX `Admin_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Destination` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nameEn` VARCHAR(191) NOT NULL,
    `nameAr` VARCHAR(191) NOT NULL,
    `regionEn` VARCHAR(191) NULL,
    `regionAr` VARCHAR(191) NULL,
    `taglineEn` VARCHAR(191) NULL,
    `taglineAr` VARCHAR(191) NULL,
    `descriptionEn` TEXT NOT NULL,
    `descriptionAr` TEXT NOT NULL,
    `featuredImage` VARCHAR(191) NOT NULL,
    `gallery` JSON NULL,
    `bestSeasonEn` VARCHAR(191) NULL,
    `bestSeasonAr` VARCHAR(191) NULL,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `seoTitleEn` VARCHAR(191) NULL,
    `seoTitleAr` VARCHAR(191) NULL,
    `seoDescEn` TEXT NULL,
    `seoDescAr` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Destination_slug_key`(`slug`),
    INDEX `Destination_slug_idx`(`slug`),
    INDEX `Destination_isFeatured_sortOrder_idx`(`isFeatured`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TourCategory` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nameEn` VARCHAR(191) NOT NULL,
    `nameAr` VARCHAR(191) NOT NULL,
    `descriptionEn` TEXT NULL,
    `descriptionAr` TEXT NULL,
    `icon` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TourCategory_slug_key`(`slug`),
    INDEX `TourCategory_slug_idx`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Tour` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleAr` VARCHAR(191) NOT NULL,
    `destinationId` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `shortDescEn` TEXT NOT NULL,
    `shortDescAr` TEXT NOT NULL,
    `fullDescEn` LONGTEXT NOT NULL,
    `fullDescAr` LONGTEXT NOT NULL,
    `featuredImage` VARCHAR(191) NOT NULL,
    `durationDays` INTEGER NOT NULL DEFAULT 1,
    `durationLabelEn` VARCHAR(191) NOT NULL,
    `durationLabelAr` VARCHAR(191) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `salePrice` DECIMAL(10, 2) NULL,
    `childPriceRatio` DECIMAL(3, 2) NOT NULL DEFAULT 0.50,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `includedEn` JSON NOT NULL,
    `includedAr` JSON NOT NULL,
    `excludedEn` JSON NOT NULL,
    `excludedAr` JSON NOT NULL,
    `importantInfoEn` TEXT NULL,
    `importantInfoAr` TEXT NULL,
    `meetingPointEn` VARCHAR(191) NULL,
    `meetingPointAr` VARCHAR(191) NULL,
    `availableDates` JSON NULL,
    `maxGuests` INTEGER NOT NULL DEFAULT 12,
    `isDemoAvailability` BOOLEAN NOT NULL DEFAULT true,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `seoTitleEn` VARCHAR(191) NULL,
    `seoTitleAr` VARCHAR(191) NULL,
    `seoDescEn` TEXT NULL,
    `seoDescAr` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Tour_slug_key`(`slug`),
    INDEX `Tour_slug_idx`(`slug`),
    INDEX `Tour_destinationId_idx`(`destinationId`),
    INDEX `Tour_categoryId_idx`(`categoryId`),
    INDEX `Tour_status_isFeatured_idx`(`status`, `isFeatured`),
    INDEX `Tour_price_idx`(`price`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TourImage` (
    `id` VARCHAR(191) NOT NULL,
    `tourId` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `altEn` VARCHAR(191) NULL,
    `altAr` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TourImage_tourId_sortOrder_idx`(`tourId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Itinerary` (
    `id` VARCHAR(191) NOT NULL,
    `tourId` VARCHAR(191) NOT NULL,
    `dayNumber` INTEGER NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleAr` VARCHAR(191) NOT NULL,
    `descriptionEn` TEXT NOT NULL,
    `descriptionAr` TEXT NOT NULL,
    `mealsEn` VARCHAR(191) NULL,
    `mealsAr` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Itinerary_tourId_dayNumber_idx`(`tourId`, `dayNumber`),
    UNIQUE INDEX `Itinerary_tourId_dayNumber_key`(`tourId`, `dayNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Customer` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NOT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Customer_email_key`(`email`),
    INDEX `Customer_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Booking` (
    `id` VARCHAR(191) NOT NULL,
    `bookingRef` VARCHAR(191) NOT NULL,
    `tourId` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `customerName` VARCHAR(191) NOT NULL,
    `customerEmail` VARCHAR(191) NOT NULL,
    `customerPhone` VARCHAR(191) NOT NULL,
    `customerCountry` VARCHAR(191) NOT NULL,
    `adults` INTEGER NOT NULL DEFAULT 1,
    `children` INTEGER NOT NULL DEFAULT 0,
    `travelDate` DATETIME(3) NOT NULL,
    `unitPrice` DECIMAL(10, 2) NOT NULL,
    `totalPrice` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `specialRequests` TEXT NULL,
    `internalNotes` TEXT NULL,
    `language` VARCHAR(191) NOT NULL DEFAULT 'en',
    `status` ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Booking_bookingRef_key`(`bookingRef`),
    INDEX `Booking_bookingRef_idx`(`bookingRef`),
    INDEX `Booking_tourId_idx`(`tourId`),
    INDEX `Booking_customerId_idx`(`customerId`),
    INDEX `Booking_status_idx`(`status`),
    INDEX `Booking_travelDate_idx`(`travelDate`),
    INDEX `Booking_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Review` (
    `id` VARCHAR(191) NOT NULL,
    `tourId` VARCHAR(191) NOT NULL,
    `authorName` VARCHAR(191) NOT NULL,
    `authorCountry` VARCHAR(191) NULL,
    `rating` INTEGER NOT NULL,
    `commentEn` TEXT NOT NULL,
    `commentAr` TEXT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Review_tourId_status_idx`(`tourId`, `status`),
    INDEX `Review_isFeatured_status_idx`(`isFeatured`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BlogPost` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleAr` VARCHAR(191) NOT NULL,
    `excerptEn` TEXT NOT NULL,
    `excerptAr` TEXT NOT NULL,
    `contentEn` LONGTEXT NOT NULL,
    `contentAr` LONGTEXT NOT NULL,
    `featuredImage` VARCHAR(191) NOT NULL,
    `categoryEn` VARCHAR(191) NOT NULL DEFAULT 'Travel Guide',
    `categoryAr` VARCHAR(191) NOT NULL DEFAULT 'دليل السفر',
    `authorName` VARCHAR(191) NOT NULL DEFAULT 'Sawahel Masr Editorial',
    `readTimeMin` INTEGER NOT NULL DEFAULT 5,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `seoTitleEn` VARCHAR(191) NULL,
    `seoTitleAr` VARCHAR(191) NULL,
    `seoDescEn` TEXT NULL,
    `seoDescAr` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `BlogPost_slug_key`(`slug`),
    INDEX `BlogPost_slug_idx`(`slug`),
    INDEX `BlogPost_isPublished_publishedAt_idx`(`isPublished`, `publishedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FAQ` (
    `id` VARCHAR(191) NOT NULL,
    `categoryEn` VARCHAR(191) NOT NULL DEFAULT 'General',
    `categoryAr` VARCHAR(191) NOT NULL DEFAULT 'عام',
    `questionEn` TEXT NOT NULL,
    `questionAr` TEXT NOT NULL,
    `answerEn` TEXT NOT NULL,
    `answerAr` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `FAQ_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ContactMessage` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `subject` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ContactMessage_isRead_createdAt_idx`(`isRead`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NewsletterSubscriber` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `language` VARCHAR(191) NOT NULL DEFAULT 'en',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `NewsletterSubscriber_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WebsiteSettings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `siteNameEn` VARCHAR(191) NOT NULL DEFAULT 'Sawahel Masr',
    `siteNameAr` VARCHAR(191) NOT NULL DEFAULT 'سواحل مصر',
    `taglineEn` VARCHAR(191) NOT NULL DEFAULT 'Curated Journeys Across Egypt''s Coasts & Wonders',
    `taglineAr` VARCHAR(191) NOT NULL DEFAULT 'رحلات استثنائية عبر سواحل مصر ومعالمها الخالدة',
    `logoUrl` VARCHAR(191) NULL,
    `email` VARCHAR(191) NOT NULL DEFAULT 'bookings@sawahelmasr.com',
    `phone` VARCHAR(191) NOT NULL DEFAULT '+20 2 0000 0000',
    `whatsapp` VARCHAR(191) NOT NULL DEFAULT '+201000000000',
    `addressEn` VARCHAR(191) NOT NULL DEFAULT 'Zamalek, Cairo, Egypt',
    `addressAr` VARCHAR(191) NOT NULL DEFAULT 'الزمالك، القاهرة، مصر',
    `defaultCurrency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `googleMapsEmbedUrl` TEXT NULL,
    `instagramUrl` VARCHAR(191) NULL,
    `facebookUrl` VARCHAR(191) NULL,
    `tiktokUrl` VARCHAR(191) NULL,
    `youtubeUrl` VARCHAR(191) NULL,
    `heroTitleEn` VARCHAR(191) NULL,
    `heroTitleAr` VARCHAR(191) NULL,
    `heroSubtitleEn` TEXT NULL,
    `heroSubtitleAr` TEXT NULL,
    `heroImageUrl` VARCHAR(191) NULL,
    `aboutStoryEn` LONGTEXT NULL,
    `aboutStoryAr` LONGTEXT NULL,
    `aboutMissionEn` TEXT NULL,
    `aboutMissionAr` TEXT NULL,
    `aboutVisionEn` TEXT NULL,
    `aboutVisionAr` TEXT NULL,
    `seoTitleEn` VARCHAR(191) NOT NULL DEFAULT 'Sawahel Masr | سواحل مصر — Premium Egyptian Travel Agency',
    `seoTitleAr` VARCHAR(191) NOT NULL DEFAULT 'سواحل مصر | Sawahel Masr — وكالة سفر مصرية فاخرة',
    `seoDescEn` TEXT NULL,
    `seoDescAr` TEXT NULL,
    `copyrightEn` VARCHAR(191) NOT NULL DEFAULT '© 2026 Sawahel Masr. All rights reserved.',
    `copyrightAr` VARCHAR(191) NOT NULL DEFAULT '© 2026 سواحل مصر. جميع الحقوق محفوظة.',
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Tour` ADD CONSTRAINT `Tour_destinationId_fkey` FOREIGN KEY (`destinationId`) REFERENCES `Destination`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tour` ADD CONSTRAINT `Tour_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `TourCategory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TourImage` ADD CONSTRAINT `TourImage_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Itinerary` ADD CONSTRAINT `Itinerary_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


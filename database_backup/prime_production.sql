CREATE DATABASE  IF NOT EXISTS `prime_productions` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `prime_productions`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: prime_productions
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('superadmin','admin') DEFAULT 'admin',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'riya','riya@gmail.com','$2b$12$.f.HX/oqfDZVXStqOEvrGuyiDLr/g66dRlVBLrJkwYiZryHy/thEC','superadmin','2026-11-24 12:40:58');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `contact` varchar(190) NOT NULL,
  `service` varchar(120) NOT NULL,
  `package_name` varchar(150) DEFAULT NULL,
  `package_price` decimal(10,2) DEFAULT NULL,
  `format` varchar(20) DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `calculator_details` json DEFAULT NULL,
  `booking_date` date DEFAULT NULL,
  `booking_time` varchar(50) DEFAULT NULL,
  `note` text,
  `status` enum('new','contacted','in_progress','completed','cancelled') DEFAULT 'new',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `email` varchar(190) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,'rrrrrr','9484673588','Real estate videos',NULL,NULL,NULL,NULL,NULL,'2026-12-04','10:49',' huvyy8uokl.','in_progress','2026-11-25 12:14:59',NULL),(2,'cfvgybhnj','9696969878','Real estate videos',NULL,NULL,NULL,NULL,NULL,'2026-12-05','19:04',NULL,'contacted','2026-11-25 12:31:05',NULL),(3,'riyaa','+919484673579','Short-form editing',NULL,NULL,NULL,NULL,NULL,'2026-12-10','11:40','videosss','cancelled','2026-11-30 06:09:32',NULL),(4,'mahetrii','abc2@gmail.com','Long-form editing',NULL,NULL,NULL,NULL,NULL,'2026-12-10','17:17','dwfghnm,','in_progress','2026-11-30 06:42:14',NULL),(5,'dfgbnmngfd','+918888888888','Gaming videos',NULL,NULL,NULL,NULL,NULL,'2026-12-12','20:48','sdefdr','completed','2026-11-30 10:14:53',NULL),(6,'dfgbnmngfd','+918888888888','Gaming videos',NULL,NULL,NULL,NULL,NULL,'2026-12-12','20:48','sdefdr','completed','2026-11-30 10:22:14',NULL),(7,'ertyuiuytre','+918989898989','Gaming videos',NULL,NULL,NULL,NULL,NULL,'2026-12-05','13:49','asdfghjk','completed','2026-11-30 13:19:56','avd@gmail.com');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `milestones`
--

DROP TABLE IF EXISTS `milestones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `milestones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `milestones`
--

LOCK TABLES `milestones` WRITE;
/*!40000 ALTER TABLE `milestones` DISABLE KEYS */;
INSERT INTO `milestones` VALUES (1,'How it began','The first steps of the Prime Productions journey.',0,1,'2026-11-25 06:12:51'),(2,'First projects','Taking on projects and building creative experience.',1,1,'2026-11-25 06:12:51'),(3,'Finding our focus','Exploring niches and finding our creative direction.',2,1,'2026-11-25 06:12:51'),(4,'Going official','Building a dedicated identity for Prime Productions.',3,1,'2026-11-25 06:12:51'),(5,'Growing the team','Bringing creative people together to do better work.',4,1,'2026-11-25 06:12:51'),(6,'Learning and improving','Improving our editing, storytelling and workflow.',5,1,'2026-11-25 06:12:51'),(7,'Building a process','Creating a more consistent process from brief to delivery.',6,1,'2026-11-25 06:12:51'),(8,'Today','Creating videos and thumbnails for brands and creators.',7,1,'2026-11-25 06:12:51');
/*!40000 ALTER TABLE `milestones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pricing_plans`
--

DROP TABLE IF EXISTS `pricing_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pricing_plans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text,
  `features` json DEFAULT NULL,
  `button_text` varchar(100) DEFAULT NULL,
  `plan_style` varchar(50) DEFAULT NULL,
  `price_inr` varchar(100) DEFAULT NULL,
  `price_usd` varchar(100) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pricing_plans`
--

LOCK TABLES `pricing_plans` WRITE;
/*!40000 ALTER TABLE `pricing_plans` DISABLE KEYS */;
INSERT INTO `pricing_plans` VALUES (1,'Per Video','Pay as you go, one video at a time.','[\"One edited video\", \"Revisions included\", \"Delivery timeline discussed\", \"Short-form or long-form\"]','Get Started','standard','7852','85',0,1,'2026-11-25 06:12:51'),(2,'Pro Plan','For creators and brands posting regularly.','[\"Monthly video package\", \"Priority delivery\", \"Thumbnails can be included\", \"Dedicated editing workflow\"]','Choose Pro','hot','Custom','Custom',1,1,'2026-11-25 06:12:51'),(3,'Talented 1% Plan','For teams that want the best of everything.','[\"Everything in Pro\", \"Priority support\", \"Content planning discussion\", \"Shoots in India can be discussed\"]','Choose Talented 1%','top','Custom','Custom',2,1,'2026-11-25 06:12:51');
/*!40000 ALTER TABLE `pricing_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `niche` varchar(100) NOT NULL,
  `format` enum('short','long') NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `icon` varchar(50) DEFAULT NULL,
  `media_url` varchar(500) DEFAULT NULL,
  `media_type` enum('video','image','youtube','vimeo') DEFAULT 'video',
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `external_url` varchar(500) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (1,'Real Estate','short','Luxury Property Reel',NULL,'⌂',NULL,'video',NULL,NULL,0,0,'2026-11-25 06:12:51','2026-11-30 13:35:12'),(2,'Gaming','short','Gaming Highlight Edit',NULL,'?',NULL,'video',NULL,NULL,1,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(3,'Talking Heads','short','Creator Talking Head',NULL,'◉',NULL,'video',NULL,NULL,2,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(4,'Clipping','short','Best Moments & Highlights',NULL,'✂',NULL,'video',NULL,NULL,3,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(5,'Real Estate','short','Property Walkthrough',NULL,'⌂',NULL,'video',NULL,NULL,4,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(6,'Gaming','short','Level Up Montage',NULL,'?',NULL,'video',NULL,NULL,5,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(7,'Talking Heads','short','Business Content',NULL,'◉',NULL,'video',NULL,NULL,6,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(8,'Clipping','short','Podcast & Stream Clips',NULL,'✂',NULL,'video',NULL,NULL,7,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(9,'Real Estate','long','Complete Property Tour',NULL,'⌂',NULL,'video',NULL,NULL,8,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(10,'Gaming','long','Gaming Video Episode',NULL,'?',NULL,'video',NULL,NULL,9,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(11,'Talking Heads','long','YouTube Interview',NULL,'◉',NULL,'video',NULL,NULL,10,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(12,'Vlogs','long','Lifestyle & Travel Vlog',NULL,'▶',NULL,'video',NULL,NULL,11,1,'2026-11-25 06:12:51','2026-11-25 06:12:51'),(13,'Podcast','long','Full Podcast Episode',NULL,'?',NULL,'video',NULL,NULL,12,1,'2026-11-25 06:12:51','2026-11-25 06:12:51');
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `description` text,
  `tags` json DEFAULT NULL,
  `points` json DEFAULT NULL,
  `turnaround` varchar(150) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Short-form editing','▯','Scroll-stopping short videos made to hold attention and drive engagement.','[\"Real Estate\", \"Gaming\", \"Talking Heads\", \"Clipping\"]','[\"Reels, Shorts & TikToks\", \"Captions and transitions\", \"Sound design and storytelling\"]','Flexible turnaround',0,1,'2026-11-25 06:12:51'),(2,'Long-form editing','▷','Professional long-form videos that keep your audience watching.','[\"Real Estate\", \"Gaming\", \"Talking Heads\", \"Vlogs\", \"Podcast\"]','[\"YouTube videos and interviews\", \"Story structure and pacing\", \"Audio and colour correction\"]','Project-based timeline',1,1,'2026-11-25 06:12:51'),(3,'Thumbnails','▧','Eye-catching thumbnails designed to make people click.','[\"Real Estate\", \"Gaming\", \"Talking Heads\"]','[\"Custom visual concepts\", \"Readable typography\", \"Platform-ready designs\"]','Quick delivery',2,1,'2026-11-25 06:12:51'),(4,'Shoots','◎','Professional shoots for brands and properties.','[\"Real Estate\", \"India\"]','[\"Real estate shoots\", \"Creative direction\", \"Professional footage\"]','Scheduled in advance',3,1,'2026-11-25 06:12:51');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site_content`
--

DROP TABLE IF EXISTS `site_content`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_content` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section_key` varchar(150) NOT NULL,
  `content` json NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `section_key` (`section_key`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site_content`
--

LOCK TABLES `site_content` WRITE;
/*!40000 ALTER TABLE `site_content` DISABLE KEYS */;
INSERT INTO `site_content` VALUES (1,'calculator_settings','{\"steps\": [{\"key\": \"stage\", \"title\": \"Creator Stage\", \"heading\": \"What’s your creator stage?\", \"options\": [[\"New Creator\", \"0–10K subscribers\", 400], [\"Growing Creator\", \"10K–100K subscribers\", 400], [\"Established Creator\", \"100K–1M subscribers\", 400], [\"Big Creator\", \"1M–10M subscribers\", 400], [\"Brand / Company\", \"Any size\", 400]], \"description\": \"Help us understand your content creation level.\"}, {\"key\": \"type\", \"title\": \"Content Type\", \"heading\": \"What type of content do you create?\", \"options\": [[\"Talking Head / Business\", \"Personal brands, founders and coaches\", 1], [\"Vlog / Lifestyle\", \"Daily vloggers, travel and lifestyle creators\", 1.22], [\"Reaction / Commentary\", \"Commentary and reaction creators\", 1.15], [\"Tech / Reviews\", \"Tech, gadget and product reviewers\", 1.2], [\"Education / Explainer\", \"Knowledge and tutorial creators\", 1.1], [\"Real Estate / Property\", \"Property tours and developers\", 1.2], [\"Podcast / Interviews\", \"Long conversations and interviews\", 1], [\"Documentary / Storytelling\", \"Story-driven and cinematic creators\", 1.5], [\"Gaming / Streaming\", \"Gamers, streamers and gameplay channels\", 1.3], [\"Other Type\", \"Any other type of video\", 1.2]], \"description\": \"Choose the content type closest to your project.\"}, {\"key\": \"length\", \"title\": \"Video Length\", \"heading\": \"What’s your typical video length?\", \"options\": [[\"0–8 minutes\", \"Short-form / quick videos\", 1], [\"8–15 minutes\", \"Standard YouTube video\", 1.15], [\"15–30 minutes\", \"In-depth content\", 1.35], [\"30–60 minutes\", \"Long-form content\", 1.6], [\"60+ minutes\", \"Extended content\", 2]], \"description\": \"Choose the average final video duration.\"}, {\"key\": \"raw\", \"title\": \"Raw Footage\", \"heading\": \"How much raw footage do you have?\", \"options\": [[\"Less than 50 GB\", \"3–4 days turnaround\", 1], [\"50 GB – 100 GB\", \"4–5 days turnaround\", 1], [\"100 GB – 200 GB\", \"5–6 days turnaround\", 1], [\"200 GB – 500 GB\", \"6–8 days turnaround\", 1], [\"500 GB – 1 TB\", \"8–10 days turnaround\", 1], [\"1 TB Plus\", \"10–14 days turnaround\", 1]], \"description\": \"Select the approximate raw footage size per video.\"}, {\"key\": \"style\", \"title\": \"Editing Style\", \"heading\": \"Choose your editing style\", \"options\": [[\"Clean Editing\", \"Smooth cuts, balanced audio and basic colour correction\", 1], [\"Creator Style\", \"Jump cuts, zooms, text highlights and music\", 1.25], [\"High-Energy Editing\", \"Fast cuts, motion graphics and sound effects\", 1.45], [\"Premium Editing\", \"Advanced colour grading and polished storytelling\", 1.8]], \"description\": \"Select the editing approach that matches your vision.\"}], \"currencyRate\": 85, \"volumeOptions\": [{\"count\": 1, \"discount\": 0}, {\"count\": 2, \"discount\": 0.1}, {\"count\": 4, \"discount\": 0.2}, {\"count\": 6, \"discount\": 0.3}, {\"count\": 8, \"discount\": 0.35}, {\"count\": 10, \"discount\": 0.4}], \"shortAddonPrice\": 50, \"thumbnailAddonPrice\": 30}','2026-11-25 06:12:51');
/*!40000 ALTER TABLE `site_content` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `testimonials`
--

DROP TABLE IF EXISTS `testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `testimonials` (
  `id` int NOT NULL AUTO_INCREMENT,
  `client_name` varchar(150) DEFAULT NULL,
  `client_role` varchar(150) DEFAULT NULL,
  `message` text NOT NULL,
  `rating` int DEFAULT '5',
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `testimonials`
--

LOCK TABLES `testimonials` WRITE;
/*!40000 ALTER TABLE `testimonials` DISABLE KEYS */;
/*!40000 ALTER TABLE `testimonials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `thumbnails`
--

DROP TABLE IF EXISTS `thumbnails`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thumbnails` (
  `id` int NOT NULL AUTO_INCREMENT,
  `niche` varchar(100) NOT NULL,
  `format` varchar(20) DEFAULT NULL,
  `before_text` varchar(255) DEFAULT NULL,
  `after_text` varchar(255) DEFAULT NULL,
  `before_image` varchar(500) DEFAULT NULL,
  `after_image` varchar(500) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `is_published` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `thumbnails`
--

LOCK TABLES `thumbnails` WRITE;
/*!40000 ALTER TABLE `thumbnails` DISABLE KEYS */;
INSERT INTO `thumbnails` VALUES (1,'Real Estate',NULL,'PROPERTY','DREAM HOME','/uploads/1795606544509-352772498.jpg','/uploads/1795606552671-66362684.jpg','/uploads/1795606557847-198495325.jpg',0,1,'2026-11-25 06:12:51'),(2,'Gaming',NULL,'GAMEPLAY','LEVEL UP',NULL,NULL,NULL,1,1,'2026-11-25 06:12:51'),(3,'Talking Heads',NULL,'NEW VIDEO','STOP THIS',NULL,NULL,NULL,2,1,'2026-11-25 06:12:51'),(4,'Real Estate',NULL,'HOUSE TOUR','VIEW NOW',NULL,NULL,NULL,3,1,'2026-11-25 06:12:51'),(5,'Gaming',NULL,'NEXT ROUND','GAME ON',NULL,NULL,NULL,4,1,'2026-11-25 06:12:51'),(6,'Talking Heads',NULL,'BUSINESS','TRUST ME',NULL,NULL,NULL,5,1,'2026-11-25 06:12:51');
/*!40000 ALTER TABLE `thumbnails` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01 13:08:39

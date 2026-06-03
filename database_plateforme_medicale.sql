-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: plateforme_medicale
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `plateforme_medicale`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `plateforme_medicale` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `plateforme_medicale`;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `appointments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint(20) unsigned NOT NULL,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `date_heure` datetime NOT NULL,
  `statut` enum('en_attente','confirme','annule','termine') NOT NULL DEFAULT 'en_attente',
  `motif` varchar(255) NOT NULL,
  `commentaire` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `appointments_doctor_id_date_heure_unique` (`doctor_id`,`date_heure`),
  KEY `appointments_patient_id_foreign` (`patient_id`),
  CONSTRAINT `appointments_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `appointments_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (1,5,2,'2026-05-30 10:00:00','termine','Contrôle cardiaque',NULL,'2026-05-29 12:12:15','2026-05-29 16:44:04'),(2,6,4,'2026-05-31 14:30:00','en_attente','Consultation générale',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,10,3,'2026-06-01 09:00:00','confirme','Consultation médicale','ana mrid','2026-05-29 16:27:18','2026-05-29 16:28:33'),(4,5,2,'2026-06-01 09:00:00','confirme','Consultation médicale',NULL,'2026-05-29 16:47:26','2026-05-29 16:47:46');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `availabilities`
--

DROP TABLE IF EXISTS `availabilities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `availabilities` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `doctor_id` bigint(20) unsigned NOT NULL,
  `jour_semaine` tinyint(3) unsigned NOT NULL,
  `heure_debut` time NOT NULL,
  `heure_fin` time NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `availabilities_doctor_id_foreign` (`doctor_id`),
  CONSTRAINT `availabilities_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `availabilities`
--

LOCK TABLES `availabilities` WRITE;
/*!40000 ALTER TABLE `availabilities` DISABLE KEYS */;
INSERT INTO `availabilities` VALUES (1,2,1,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(2,2,2,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,2,3,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(4,2,4,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(5,2,5,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(6,3,1,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(7,3,2,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(8,3,3,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(9,3,4,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(10,3,5,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(11,4,1,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(12,4,2,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(13,4,3,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(14,4,4,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(15,4,5,'09:00:00','17:00:00',1,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(16,2,6,'09:00:00','12:00:00',1,'2026-05-29 12:18:12','2026-05-29 12:18:12');
/*!40000 ALTER TABLE `availabilities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `consultations`
--

DROP TABLE IF EXISTS `consultations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `consultations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `appointment_id` bigint(20) unsigned NOT NULL,
  `medical_record_id` bigint(20) unsigned NOT NULL,
  `diagnostic` text NOT NULL,
  `compte_rendu` text DEFAULT NULL,
  `recommandations` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `consultations_appointment_id_unique` (`appointment_id`),
  KEY `consultations_medical_record_id_foreign` (`medical_record_id`),
  CONSTRAINT `consultations_appointment_id_foreign` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `consultations_medical_record_id_foreign` FOREIGN KEY (`medical_record_id`) REFERENCES `medical_records` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `consultations`
--

LOCK TABLES `consultations` WRITE;
/*!40000 ALTER TABLE `consultations` DISABLE KEYS */;
INSERT INTO `consultations` VALUES (1,1,1,'Diagnostic modifié','Compte rendu modifié','Suivi dans 15 jours','2026-05-29 16:44:04','2026-05-30 14:50:48');
/*!40000 ALTER TABLE `consultations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctor_profiles`
--

DROP TABLE IF EXISTS `doctor_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `doctor_profiles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `specialty_id` bigint(20) unsigned NOT NULL,
  `numero_ordre` varchar(255) NOT NULL,
  `adresse_cabinet` varchar(255) NOT NULL,
  `duree_consultation` smallint(5) unsigned NOT NULL DEFAULT 30,
  `tarif_consultation` decimal(8,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `doctor_profiles_user_id_unique` (`user_id`),
  UNIQUE KEY `doctor_profiles_numero_ordre_unique` (`numero_ordre`),
  KEY `doctor_profiles_specialty_id_foreign` (`specialty_id`),
  CONSTRAINT `doctor_profiles_specialty_id_foreign` FOREIGN KEY (`specialty_id`) REFERENCES `specialties` (`id`) ON DELETE CASCADE,
  CONSTRAINT `doctor_profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctor_profiles`
--

LOCK TABLES `doctor_profiles` WRITE;
/*!40000 ALTER TABLE `doctor_profiles` DISABLE KEYS */;
INSERT INTO `doctor_profiles` VALUES (1,2,1,'MED-1001','12 Avenue Mohammed V, Casablanca',30,360.00,'2026-05-29 12:12:15','2026-05-29 16:43:44'),(2,3,2,'MED-1002','8 Rue Al Massira, Rabat',30,300.00,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,4,4,'MED-1003','5 Boulevard Zerktouni, Marrakech',30,250.00,'2026-05-29 12:12:15','2026-05-29 12:12:15');
/*!40000 ALTER TABLE `doctor_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `medical_records`
--

DROP TABLE IF EXISTS `medical_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `medical_records` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint(20) unsigned NOT NULL,
  `antecedents` text DEFAULT NULL,
  `allergies` text DEFAULT NULL,
  `traitements_en_cours` text DEFAULT NULL,
  `notes_confidentielles` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `medical_records_patient_id_unique` (`patient_id`),
  CONSTRAINT `medical_records_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `medical_records`
--

LOCK TABLES `medical_records` WRITE;
/*!40000 ALTER TABLE `medical_records` DISABLE KEYS */;
INSERT INTO `medical_records` VALUES (1,5,'Aucun antécédent majeur déclaré.','Non renseigné','insuline','mridaa','2026-05-29 12:12:15','2026-05-29 16:34:01'),(2,6,'Aucun antécédent majeur déclaré.','Non renseigné','Aucun traitement en cours.',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,7,'Aucun antécédent majeur déclaré.','Non renseigné','Aucun traitement en cours.',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(4,8,'Aucun antécédent renseigné.','Non renseigné','Aucun traitement renseigné.',NULL,'2026-05-29 12:23:07','2026-05-29 12:23:07'),(5,9,'Aucun antécédent renseigné.','Non renseigné','Aucun traitement renseigné.',NULL,'2026-05-29 12:25:24','2026-05-29 12:25:24'),(6,10,'Aucun antécédent renseigné.','Non renseigné','Aucun traitement renseigné.',NULL,'2026-05-29 16:26:54','2026-05-29 16:26:54');
/*!40000 ALTER TABLE `medical_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2014_10_12_000000_create_users_table',1),(2,'2014_10_12_100000_create_password_reset_tokens_table',1),(3,'2019_08_19_000000_create_failed_jobs_table',1),(4,'2019_12_14_000001_create_personal_access_tokens_table',1),(5,'2026_05_29_000001_create_medical_platform_tables',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patient_profiles`
--

DROP TABLE IF EXISTS `patient_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `patient_profiles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `date_naissance` date DEFAULT NULL,
  `sexe` enum('femme','homme') DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `groupe_sanguin` varchar(5) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `patient_profiles_user_id_unique` (`user_id`),
  CONSTRAINT `patient_profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patient_profiles`
--

LOCK TABLES `patient_profiles` WRITE;
/*!40000 ALTER TABLE `patient_profiles` DISABLE KEYS */;
INSERT INTO `patient_profiles` VALUES (1,5,'1996-04-18','femme','Casablanca','O+','2026-05-29 12:12:15','2026-05-29 12:12:15'),(2,6,'1988-10-02','homme','Casablanca','A+','2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,7,'2001-01-25','femme','Casablanca','B+','2026-05-29 12:12:15','2026-05-29 12:12:15'),(4,8,'1998-03-12','homme','Casablanca','A+','2026-05-29 12:23:07','2026-05-29 12:23:07'),(5,9,'2006-10-04','homme','casablanca isisis','O-','2026-05-29 12:25:24','2026-05-29 12:25:24'),(6,10,'2006-05-29','homme','casablanca isisis','O-','2026-05-29 16:26:54','2026-05-29 16:26:54');
/*!40000 ALTER TABLE `patient_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (13,'App\\Models\\User',8,'plateforme-medicale','599cb2aa64fee364d288fe52a51562b507aab48d1379257562d6d3417271bf9c','[\"*\"]','2026-05-29 12:23:07',NULL,'2026-05-29 12:23:07','2026-05-29 12:23:07');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescriptions`
--

DROP TABLE IF EXISTS `prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `prescriptions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `consultation_id` bigint(20) unsigned NOT NULL,
  `medicament` varchar(255) NOT NULL,
  `dosage` varchar(255) NOT NULL,
  `frequence` varchar(255) NOT NULL,
  `duree` varchar(255) NOT NULL,
  `instructions` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `prescriptions_consultation_id_foreign` (`consultation_id`),
  CONSTRAINT `prescriptions_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescriptions`
--

LOCK TABLES `prescriptions` WRITE;
/*!40000 ALTER TABLE `prescriptions` DISABLE KEYS */;
INSERT INTO `prescriptions` VALUES (1,1,'Vitamine C','500 mg','1 fois par jour','7 jours','Après repas','2026-05-29 16:44:40','2026-05-30 14:50:48'),(2,1,'Paracétamol','500 mg','1 comprimé toutes les 8 heures si douleur','3 jours','Ne pas dépasser 3 comprimés par jour.','2026-05-29 16:52:08','2026-05-30 14:49:19'),(3,1,'vodka','2','2','4','moti','2026-06-02 12:42:55','2026-06-02 12:42:55');
/*!40000 ALTER TABLE `prescriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `specialties`
--

DROP TABLE IF EXISTS `specialties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `specialties` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `specialties_nom_unique` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `specialties`
--

LOCK TABLES `specialties` WRITE;
/*!40000 ALTER TABLE `specialties` DISABLE KEYS */;
INSERT INTO `specialties` VALUES (1,'Cardiologie','Suivi des maladies du coeur et de la circulation.','2026-05-29 12:12:15','2026-05-29 12:12:15'),(2,'Dermatologie','Diagnostic et traitement des maladies de la peau.','2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,'Pédiatrie','Suivi médical des enfants et adolescents.','2026-05-29 12:12:15','2026-05-29 12:12:15'),(4,'Médecine générale','Consultations courantes et orientation médicale.','2026-05-29 12:12:15','2026-05-29 12:12:15');
/*!40000 ALTER TABLE `specialties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` enum('patient','medecin','administrateur') NOT NULL DEFAULT 'patient',
  `telephone` varchar(255) DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Administrateur Principal','admin@clinique.test','administrateur','0600000000',1,NULL,'$2y$10$9d3cAlKhQNzCIX7c1kSAluQzVOSad.lm/E.oSYfu18ERbF/6aBfn6',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(2,'Dr. Nadia El Amrani','nadia@clinique.test','medecin','0611223344',1,NULL,'$2y$10$zoFGYSh.pfON5T/bZOQvce0VgAp72iiO3RMIPjB8v1ZABL/jOXvG.',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(3,'Dr. Youssef Benali','youssef@clinique.test','medecin','0655667788',1,NULL,'$2y$10$E5Os7YjdQArbD5IFMP5nrucyfyr0lCCkSkuKSWdqgpbrCkesoCvdq',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(4,'Dr. Salma Idrissi','salma@clinique.test','medecin','0677889900',1,NULL,'$2y$10$3OAL6p8wrkdsi71Pmj9nrOakmioJya6XsLG3vYLvf8pKQpmImkDtG',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(5,'Meryem Alaoui','meryem@example.test','patient','0601020304',1,NULL,'$2y$10$xkfu6M5oFfMjPBYqIJjRIune/MyxJsJA3pL5Rtf8oOHZ6wLGIv/aG',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(6,'Karim Bennis','karim@example.test','patient','0605060708',1,NULL,'$2y$10$Tmdx1uQv9VX8UzyfK.ErMuoqFrZiflmN3urTCsH4ElLXKLqwJvx6O',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(7,'Imane Fassi','imane@example.test','patient','0610101214',1,NULL,'$2y$10$qV9mXjoRffm5DEiT8skFJOn4SU8libParlLryhVAKEurPl9kSZKzG',NULL,'2026-05-29 12:12:15','2026-05-29 12:12:15'),(8,'Patient Final','patient.final.939615069@example.test','patient','0612345678',1,NULL,'$2y$10$tESsEY09bMvbsgS8/fY7K.GjROlUYwbfLle7BkDUFgCzeGucV39Li',NULL,'2026-05-29 12:23:07','2026-05-29 12:23:07'),(9,'Amine Bahaa','bahaaa@gmail.com','patient','0708308618',1,NULL,'$2y$10$fMqwe0Fr9gsyZaRpK5nNzuOpL/6wxILZCoVXmUD42nlxGaGB4gUuy',NULL,'2026-05-29 12:25:24','2026-05-29 12:25:24'),(10,'youssef mnawar','youssefmnaware@gmail.com','patient','0708308619',1,NULL,'$2y$10$XxeHHhR8bjoshV7.oz3Zy.OQ.FVxOeVqTNBSkuG90teL8mOa8P6s.',NULL,'2026-05-29 16:26:54','2026-05-29 16:26:54');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-02 23:37:02

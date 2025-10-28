CREATE TABLE `preferences` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`value` text,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `preferences_key_unique` ON `preferences` (`key`);--> statement-breakpoint
CREATE TABLE `usage_stats` (
	`id` text PRIMARY KEY NOT NULL,
	`provider` text NOT NULL,
	`model` text NOT NULL,
	`operation` text NOT NULL,
	`tokens_used` integer NOT NULL,
	`cost` real,
	`duration_ms` integer NOT NULL,
	`success` integer DEFAULT true NOT NULL,
	`error_message` text,
	`project_id` text,
	`feature_plan_id` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
-- Add absolute_path column as nullable first
ALTER TABLE `discovered_files` ADD `absolute_path` text;

-- Update existing rows to set absolute_path equal to file_path (as a fallback)
-- In practice, these old records won't have the full path but this prevents NULL values
UPDATE `discovered_files` SET `absolute_path` = `file_path` WHERE `absolute_path` IS NULL;

-- Note: Existing discovered files will need to be re-discovered to get correct absolute paths
-- The application should handle missing absolute paths gracefully
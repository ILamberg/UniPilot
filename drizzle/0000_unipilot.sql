CREATE TABLE `academic_courses` (
	`id` text PRIMARY KEY NOT NULL,
	`majorId` text,
	`title` text NOT NULL,
	`credits` integer NOT NULL,
	`difficulty` integer NOT NULL,
	FOREIGN KEY (`majorId`) REFERENCES `majors`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `academic_records` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`semester` text NOT NULL,
	`gpa` real NOT NULL,
	`credits` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE UNIQUE INDEX `academic_records_semester` ON `academic_records` (`userId`,`semester`);
--> statement-breakpoint
CREATE TABLE `achievements` (
	`userId` text NOT NULL,
	`code` text NOT NULL,
	`earnedAt` text NOT NULL,
	PRIMARY KEY(`userId`, `code`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `advisors` (
	`advisorId` text NOT NULL,
	`studentId` text NOT NULL,
	PRIMARY KEY(`advisorId`, `studentId`),
	FOREIGN KEY (`advisorId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`studentId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `ai_conversations` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`service` text NOT NULL,
	`prompt` text NOT NULL,
	`response` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `ai_conversations_user` ON `ai_conversations` (`userId`,`createdAt`);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` text PRIMARY KEY NOT NULL,
	`opportunityId` text NOT NULL,
	`userId` text NOT NULL,
	`status` text DEFAULT 'submitted' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE UNIQUE INDEX `applications_unique` ON `applications` (`opportunityId`,`userId`);
--> statement-breakpoint
CREATE INDEX `applications_user` ON `applications` (`userId`);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`actorId` text,
	`action` text NOT NULL,
	`resourceId` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `audit_actor` ON `audit_logs` (`actorId`);
--> statement-breakpoint
CREATE TABLE `auth_tokens` (
	`hash` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`kind` text NOT NULL,
	`expiresAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

--> statement-breakpoint
CREATE TABLE `career_paths` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);

--> statement-breakpoint
CREATE TABLE `career_skills` (
	`careerId` text NOT NULL,
	`skillId` text NOT NULL,
	`required` integer NOT NULL,
	PRIMARY KEY(`careerId`, `skillId`),
	FOREIGN KEY (`careerId`) REFERENCES `career_paths`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`skillId`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `certifications` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`title` text NOT NULL,
	`issuer` text NOT NULL,
	`issuedAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `certifications_user` ON `certifications` (`userId`);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`website` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `course_enrollments` (
	`userId` text NOT NULL,
	`courseId` text NOT NULL,
	`completedLessons` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`userId`, `courseId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`courseId`) REFERENCES `learning_courses`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `course_prerequisites` (
	`courseId` text NOT NULL,
	`prerequisiteId` text NOT NULL,
	PRIMARY KEY(`courseId`, `prerequisiteId`),
	FOREIGN KEY (`courseId`) REFERENCES `academic_courses`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`prerequisiteId`) REFERENCES `academic_courses`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `credit_ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`delta` integer NOT NULL,
	`reason` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `credit_ledger_user` ON `credit_ledger` (`userId`);
--> statement-breakpoint
CREATE TABLE `credits` (
	`userId` text PRIMARY KEY NOT NULL,
	`balance` integer DEFAULT 20 NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "credits_nonnegative" CHECK("credits"."balance" >= 0)
);

--> statement-breakpoint
CREATE TABLE `cvs` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`filename` text NOT NULL,
	`storageKey` text,
	`content` text,
	`analysis` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `cvs_user` ON `cvs` (`userId`);
--> statement-breakpoint
CREATE TABLE `departments` (
	`id` text PRIMARY KEY NOT NULL,
	`facultyId` text NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`facultyId`) REFERENCES `faculties`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `enrollments` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`courseId` text NOT NULL,
	`semester` text NOT NULL,
	`status` text NOT NULL,
	`grade` real,
	`score` real,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`courseId`) REFERENCES `academic_courses`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE UNIQUE INDEX `enrollments_unique` ON `enrollments` (`userId`,`courseId`,`semester`);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` text PRIMARY KEY NOT NULL,
	`tenant` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`category` text NOT NULL,
	`date` text NOT NULL,
	`location` text NOT NULL
);

--> statement-breakpoint
CREATE TABLE `faculties` (
	`id` text PRIMARY KEY NOT NULL,
	`universityId` text NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `graduates` (
	`userId` text PRIMARY KEY NOT NULL,
	`graduatedAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

--> statement-breakpoint
CREATE TABLE `interventions` (
	`id` text PRIMARY KEY NOT NULL,
	`advisorId` text NOT NULL,
	`studentId` text NOT NULL,
	`note` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`advisorId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`studentId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `interventions_advisor` ON `interventions` (`advisorId`);
--> statement-breakpoint
CREATE TABLE `learning_courses` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`instructor` text NOT NULL,
	`price` real NOT NULL,
	`hours` integer NOT NULL,
	`difficulty` text NOT NULL
);

--> statement-breakpoint
CREATE TABLE `majors` (
	`id` text PRIMARY KEY NOT NULL,
	`departmentId` text NOT NULL,
	`name` text NOT NULL,
	`requiredCredits` integer DEFAULT 120 NOT NULL,
	FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `messages` (
	`id` text PRIMARY KEY NOT NULL,
	`senderId` text NOT NULL,
	`recipientId` text NOT NULL,
	`body` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`senderId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`recipientId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`priority` text DEFAULT 'normal' NOT NULL,
	`read` integer DEFAULT 0 NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `notifications_user_read` ON `notifications` (`userId`,`read`);
--> statement-breakpoint
CREATE TABLE `opportunities` (
	`id` text PRIMARY KEY NOT NULL,
	`tenant` text NOT NULL,
	`ownerId` text,
	`companyId` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`type` text NOT NULL,
	`location` text NOT NULL,
	`mode` text NOT NULL,
	`paid` integer NOT NULL,
	`duration` integer DEFAULT 0 NOT NULL,
	`salary` text DEFAULT '' NOT NULL,
	`skills` text NOT NULL,
	`gpa` real DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `opportunities_tenant_type` ON `opportunities` (`tenant`,`type`);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`idempotencyKey` text NOT NULL,
	`amount` real NOT NULL,
	`product` text NOT NULL,
	`provider` text DEFAULT 'mock' NOT NULL,
	`status` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE UNIQUE INDEX `payment_idempotency` ON `payments` (`userId`,`idempotencyKey`);
--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`data` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `plans_user` ON `plans` (`userId`);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`url` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'planning' NOT NULL,
	`evaluation` text,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE INDEX `projects_user` ON `projects` (`userId`);
--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	`resetAt` integer NOT NULL
);

--> statement-breakpoint
CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`kind` text NOT NULL,
	`content` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `saved_items` (
	`userId` text NOT NULL,
	`kind` text NOT NULL,
	`itemId` text NOT NULL,
	PRIMARY KEY(`userId`, `kind`, `itemId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `sessions` (
	`tokenHash` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`expiresAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

--> statement-breakpoint
CREATE INDEX `sessions_user` ON `sessions` (`userId`);
--> statement-breakpoint
CREATE TABLE `skills` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);

--> statement-breakpoint
CREATE TABLE `student_skills` (
	`userId` text NOT NULL,
	`skillId` text NOT NULL,
	`level` integer NOT NULL,
	`evidence` text DEFAULT 'self-assessed' NOT NULL,
	PRIMARY KEY(`userId`, `skillId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`skillId`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "skill_bounds" CHECK("student_skills"."level" between 0 and 100)
);

--> statement-breakpoint
CREATE TABLE `students` (
	`userId` text PRIMARY KEY NOT NULL,
	`universityId` text,
	`majorId` text,
	`gpa` real DEFAULT 0 NOT NULL,
	`completedCredits` integer DEFAULT 0 NOT NULL,
	`requiredCredits` integer DEFAULT 120 NOT NULL,
	`careerGoal` text DEFAULT 'data-analyst' NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`profileVisible` integer DEFAULT 0 NOT NULL,
	`gpaVisible` integer DEFAULT 0 NOT NULL,
	`graduationYear` integer DEFAULT 2027 NOT NULL,
	`notificationPrefs` text DEFAULT '{}' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`majorId`) REFERENCES `majors`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "gpa_bounds" CHECK("students"."gpa" between 0 and 4),
	CONSTRAINT "credit_bounds" CHECK("students"."completedCredits" >= 0 and "students"."requiredCredits" > 0)
);

--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`userId` text PRIMARY KEY NOT NULL,
	`plan` text DEFAULT 'free' NOT NULL,
	`cycle` text DEFAULT 'monthly' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`updatedAt` text NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `teams` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text NOT NULL,
	`projectId` text NOT NULL,
	`members` text NOT NULL,
	`rationale` text NOT NULL,
	FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `universities` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`nameAr` text NOT NULL
);

--> statement-breakpoint
CREATE TABLE `university_news` (
	`id` text PRIMARY KEY NOT NULL,
	`tenant` text NOT NULL,
	`universityId` text,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`category` text NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`universityId`) REFERENCES `universities`(`id`) ON UPDATE no action ON DELETE no action
);

--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`tenant` text NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`passwordHash` text,
	`role` text DEFAULT 'student' NOT NULL,
	`verified` integer DEFAULT 0 NOT NULL,
	`demo` integer DEFAULT 0 NOT NULL,
	`createdAt` text NOT NULL,
	CONSTRAINT "valid_role" CHECK("users"."role" in ('student','graduate','advisor','university','employer','admin'))
);

--> statement-breakpoint
CREATE UNIQUE INDEX `users_email` ON `users` (`email`);
--> statement-breakpoint
CREATE INDEX `users_tenant_role` ON `users` (`tenant`,`role`);
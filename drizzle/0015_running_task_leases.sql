CREATE INDEX `operation_task_runs_running_idx` ON `operation_task_runs` (`task`,`started_at`,`id`) WHERE "operation_task_runs"."status" = 'running';
--> statement-breakpoint
PRAGMA optimize;

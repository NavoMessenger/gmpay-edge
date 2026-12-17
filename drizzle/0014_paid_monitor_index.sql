CREATE INDEX `orders_paid_monitor_idx` ON `orders` (`paid_at`,`id`) WHERE "orders"."status" IN ('paid', 'overpaid');
--> statement-breakpoint
PRAGMA optimize;

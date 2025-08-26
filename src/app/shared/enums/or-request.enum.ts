export enum ORRequestStatusEnum {
	scheduled = "scheduled",
	pending = "pending",
	cancelled = "cancelled",
	completed = "completed",
	Completed = "Completed",
  confirmed = "confirmed",
}

export enum ORAptType {
  SAME_VISIT = "Same Visit",
  APPOINTMENT = "Appointment"
}

export enum ORScheduleStatusEnum {
	PENDING_CHECK_IN = "Pending Check In",
  IN_WAITING_ROOM = "In Waiting Room",
  IN_OPERATING_ROOM = "In Operating Room",
  IN_RECOVERY_ROOM = "In Recovery Room",
  COMPLETED = "Completed"
}

export enum ORAptStatusEnum {
	SCHEDULED = "scheduled",
	RESCHEDULED = "rescheduled",
	CANCELLED = "cancelled",
	MISSED = "missed",
	VISITED = "visited"
}
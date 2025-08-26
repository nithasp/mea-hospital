export enum AppointmentStatusEnum {
	DRAFT = "Draft",
	SCHEDULED = "Scheduled",
	RE_SCHEDULED = "Re-Scheduled",
	CANCELED = "Canceled",
	CHECKED_IN = "Checked In",
	COMPLETED = "Completed",
	PENDING = "Pending",
	IN_PROGRESS = "In Progress",
	WAITING_COMPLETE = "Waiting Complete"
}

export enum OpdVisitStatusEnum {
	CHECKED_IN = "Checked In",
	TRIAGE = "Triage",
	COMPLETED = "Completed",
	DOCTOR_COMPLETE = "Doctor Complete",
	DOCTOR_CHECKED_IN = "Doctor Checked In",
	FORWARD_TO_DOCTOR = "Forward To Doctor",
	NURSE_CHECKED_IN = "Nurse Checked In",
	CANCELED = "Canceled",
	AWAITING_DISCHARGE = "Awaiting Discharge",
  DISCHARGE_INITIATED = "Discharge Initiated",
	PENDING = "Pending",
	ADMITTED = "Admitted",
	CANCELLED = "Cancelled",
  CONSULT = "Consult"
}

export enum VisitStatusEnum {
	PENDING = "Pending",
	CHECKED_IN = "Checked In",
	NURSE_CHECKED_IN = "Nurse Checked In",
  FORWARD_TO_DOCTOR = "Forward To Doctor",
  DOCTOR_CHECKED_IN = "Doctor Checked In",
  DOCTOR_COMPLETE = "Doctor Complete",
	WAITING_COMPLETE = "Waiting Complete",
	COMPLETED = "Completed",
	CANCELLED = "Cancelled",
  TRIAGE = "Triage",
	IN_PROGRESS = "In Progress",
  ADMITTED = "Admitted",
  DISCHARGE_INITIATED = "Discharge Initiated",
  AWAITING_DISCHARGE = "Awaiting Discharge"
}

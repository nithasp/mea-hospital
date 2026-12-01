export enum MedicalRecordDocStatusEnum {
	PENDING_APPROVAL = "Pending approval",
	REQUEST_CANCELLED = "Request cancelled",
	REJECTED = "Rejected",
	PENDING_RECEIVED = "Pending received",
	RECEIVED = "Received",
	RETURNED = "Returned",
	RETURN_OVER_DUE = "Return over due",
	APPROVED = "Approved"
}
export enum MedicalRecordStatusEnum {
	NO_REQUESTED = "No Request",
	ACTIVE = "Active",
	LOST = "Lost",
	REJECTED = "Rejected",
	APPROVED = "Approved",
	RETURNED = "Returned",
	RECEIVED = "Received"
}

export enum MedicalRecordRequestFromEnum {
	APPROVAL = "APPROVAL",
	RECEIVE = "RECEIVE",
	OPD = "OPD",
	IPD = "IPD"
}

export enum MedicalRecordTypeEnum {
	ALL_RECORDS = "All Medical Records",
	ACTIVE_REQUESTS = "Active Requests",
	COMPLETE_REQUESTS = "Complete Requests"
}

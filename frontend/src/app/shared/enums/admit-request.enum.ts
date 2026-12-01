export enum AdmitRequestStatusEnum {
	PENDING = "Pending",
	CANCELLED = "Cancelled",
	BOOKED_BED = "Booked Bed",
	COMPLETED = "Completed"
}

export enum AdmitRequestTypeEnum {
	DIRECT_ADMISSION = "Direct Admit",
	ADMISSION = "Admission",
}

export enum AdmitRequestSeverityEnum {
	NORMAL = "Normal",
	URGENT = "Urgent",
}

export enum BedOccupancyEnum {
  VACANT = "Vacant",
  HOLD = "Hold",
  OCCUPIED = "Occupied",
  DISCHARGE_PROCESS = "Discharge Process"
}

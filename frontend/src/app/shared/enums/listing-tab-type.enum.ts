export enum PatientListTypeEnum {
	ALL_PATIENT = "All Patient",
	APPOINTMENT = "Appointment",
	CHECKED_INN = "Checked-In",
	COMPLETED = "Completed"
}

export enum OpdListTypeEnum {
	ALL_PATIENTS = "All Patients Today",
	PENDING = "Pending",
	CHECK_IN = "Checked In",
	IN_PROGRESS = "In Progress",
	WAITING_COMPLETE = "Waiting Complete",
	COMPLETED = "Completed"
}

export enum BillingOpdListTypeEnum {
	ONGOING = "Ongoing",
	READY_FOR_BILLING = "Ready For Billing",
	COMPLETED = "Completed"
}

export enum BillingIpdListTypeEnum {
	ADMISSION = "Admit",
	DISCHARGE = "Discharge",
	COMPLETED = "Completed"
}

export enum InventoryStockListTypeEnum {
	MEDICINE = "medicine",
	SUPPLY = "supply",
	EQUIPMENT_ASSET = "equipment-asset",
	SERVICE = "service",
	CONSUMABLE = "consumable"
}

export enum BillingInvoiceManagementListTypeEnum {
	PENDING = "pending",
	INVOICE_RECEIPT = "receipt",
	BAD_DEBT = "bad-debt"
}

export enum PayorBillingOpdListTypeEnum {
	ONGOING = "Ongoing",
	READY_FOR_BILLING = "Ready For Billing"
}

export enum PayorBillingIpdListTypeEnum {
	ADMISSION = "Admit",
	DISCHARGE = "Discharge"
}

export enum ProcurementIncomingPrListTypeEnum {
	PENDING = "Pending",
	COMPLETED = "Completed"
}

export enum CheckUpPatientListTypeEnum {
	PREPARED_CHECKLIST = "Prepared Checklist",
	PENDING = "Pending",
	IN_PROGRESS = "In Progress",
	WAITING_COMPLETE = "Waiting Complete",
	COMPLETED = "Completed"
}

export enum ProcurementPoTypeEnum {
	NEW = "New",
  EXISTING = "Existing"
}

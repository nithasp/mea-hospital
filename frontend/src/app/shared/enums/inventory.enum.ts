export enum TRStatusEnum {
	TR_CREATED = "TR Created",
	TR_SENT = "TR Sent",
	PENDING_RECEIVE = "Pending receive",
	PARTIALLY_RECEIVE = "Partially receive",
	CANCELLED = "Cancelled",
	TR_REJECT = "TR Reject",
	RECEIVE_REJECT = "Receive Reject",
	FORCE_COMPLETE = "Force Complete",
	COMPLETE = "Complete"
}

export enum FullfillmentStatusEnum {
	PENDING = "Pending",
	RECEIVED = "Received",
	DISPATCH = "Dispatch",
	PARTIALLY_DISPATCH = "Partially Dispatch",
	PARTIALLY_RECEIVED = "Partially Received",
	REJECT = "Reject",
	CANCELLED = "Cancelled",
	COMPLETE = "Complete"
}

export enum PRStatusEnum {
	CANCELLED = "Canceled",
	PR_CREATED = "PR Created",
	PR_SENT = "PR Sent",
	PO_GENERATE = "PO Generated"
}

export enum InventoryPRListTypeEnum {
	PENDING = "pending",
	COMPLETE = "complete"
}

export enum InventoryPOReceiveListTypeEnum {
	PENDING = "pending",
	ARRIVE = "arrive",
	WRONG_INV = "wronginv",
	COMPLETE = "complete"
}

export enum POStatusEnum {
  PO_CREATED = "PO Created",
	SENT_TO_VENDOR = "Sent to vendor",
	ARRIVED = "Arrived",
	PARTIAL_RECEIVE = "Partially Receive",
	COMPLETE = "Completed",
	CANCELLED = "Cancelled"
}

export enum PRTypeEnum {
	INQUIRY_TO_PURCHASE = "Inquiry to purchase",
	PURCHASE_REQUEST = "Purchase Request"
}

export enum PRItemFreshnessEnum {
	EXISTING_ITEM = "Existing item",
	NEW_ITEM = "New item"
}

export enum InventoryPriorityEnum {
	NORMAL = "Normal",
	URGENT = "Urgent"
}

export enum DispatchStatusEnum {
  COMPLETE = "Complete",
  DISPATCH = "Dispatch",
  CANCELED = "Canceled",
  REJECT = "Reject"
}

export enum WatingReceiveFullfillmentStatusEnum {
  PENDING = "Pending",	
	DISPATCHED = "Dispatched",
	PARTIAL_RECEIVED= "Partial received",
  REJECTED = "Rejected",	
  RECEIVED = "Received",	
}

export enum InventoryOrganizationStaffTypeEnum {
	MEDICAL = "Medical",
	NON_MEDICAL = "Non-Medical",
  OTHER = "Other"
}

export enum InventoryPOReceiveReceiveTypeEnum {
	RECEIVE_AND_ADD_ITEM_TO_STOCK = "Receive and add item to stock",
	RECEIVE_ONLY_ACCOUNTING = "Receive only[accounting]",
}

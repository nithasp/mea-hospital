export enum VisitTypeEnum {
	OPD = "OPD",
	IPD = "IPD",
	CHECK_UP = "Check-up"
}

export enum PayerTypeEnum {
	SELFPAY = "Self Pay"
}

export enum SeverityTypeEnum {
	Emergency = "Emergency",
	Normal = "Normal",
	Urgent = "Urgent"
}

export enum StatusTypeEnum {
	PENDING = "PENDING",
	IN_PROGRESS = "IN_PROGRESS",
	REPORTED = "REPORTED"
}

export interface Column {
	columnLabel: any;
	valueFieldPath: any;
	fieldId: string;
	width: string;
	sortable?: boolean;
	cellTemplate?: any;
	visible?: boolean;
	original?: Column;
}

export interface TransformedColumn {
	name: string;
	visible: boolean;
	original: Column;
}
export interface StatusDetail {
	text: string;
	enumValue: any;
}

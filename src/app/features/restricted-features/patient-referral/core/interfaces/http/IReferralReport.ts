import { IDateRange } from "@shared/models/interfaces/base/IBase";

export interface IReportSubData {
	employee?: number;
	family?: number;
	personnel?: number;
}

export interface IReferralReport {
	start_date: string;
	end_date: string;
	dateRange: IDateRange;

	referral: number[] | null;
	dialysis: number[] | null;
	accident: number[] | null;
	division: number[];
	all_division: boolean;

	// summary?: number | null;
	// all?: number | null;
	// by_division?: number | null;

	referralTypes: any[] | null;
	permissionTypes: any[] | null;
	suggestionTypes: any[] | null; // for SocialWork-report Type

	in_suggestion: any | null; // for SocialWork-report Type
	out_suggestion: any | null; // for SocialWork-report Type
}

// NOTE: pdf จะ filter ได้ 3 แบบโดยเลือกอย่างใดอย่างหนึ่ง  1 summery , 2 all , 3 byDivision
// NOTE: case 1 summary ไม่สน referralType , forwarder
export interface IReferralReportSummary extends IReferralReport {
	summary: number;
}

// NOTE: case 2 all แสดงตาม division สน referralType , forwarder
export interface IReferralReportAll extends IReferralReport {
	all: number;
}

// NOTE: case 3 by division
export interface IReferralReportByDivision extends IReferralReport {
	by_division: number;
}

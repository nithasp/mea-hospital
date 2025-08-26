import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IReportDownloadDetail extends IConcurrencyRequestV2 {
	report_name: string;
	status: string;
	file_path: string;
	staff_name: string;
	staff_uuid: string;
	error_reason: string;
	bucket_id: number;
	filter?: any;
}

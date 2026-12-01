import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ISeverityEnum extends IConcurrencyRequestV2 {
	severity_type: string;
	severity_module: string;
}

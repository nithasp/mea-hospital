import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { Observable } from "rxjs";

@Injectable()
export class MeaService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {
	}

	syncEmployeeDataByCitizenId(citizenId: string) {
		return this.baseGatewayHttpService.postV2(`hr/sync/patient-data/${citizenId}`, undefined);
	}

	getEmployeeDataByCitizenId(citizenId: string): Observable<{ data: { person: MEAPerson, benefits: MEABenefits[] } }> {
		return this.baseGatewayHttpService.getV2(`hr/employee-family/${citizenId}`);
	}
}

// {
// 	"type": "Employee",
// 	"person": {
// 	"gender": 18,
// 		"marital_status": 1196,
// 		"employee_id": "00600724",
// 		"prefix_code": "3",
// 		"prefix": "",
// 		"first_name": "ดวงจันทร์",
// 		"last_name": "เทพหัสดิน ณ อยุธยา",
// 		"gender_code": "2",
// 		"birth_date": "19470210",
// 		"marital_status_code": "0",
// 		"nationality": 273,
// 		"employment_start_date": "19651116",
// 		"termination_date": "20071001",
// 		"termination_reason": "เกษียณอายุ",
// 		"department_code": "00001422",
// 		"position_code_c": "10000016",
// 		"position_name_c": "นบ.10 ผู้อำนวยการกอง",
// 		"position_abbr_c": "นบ.10 ผอ",
// 		"cost_center_code": "",
// 		"position_code_s": "99999999",
// 		"position_name_s": "",
// 		"position_abbr_s": "",
// 		"effective_start_date": "20071001",
// 		"termination_reason_code": "09",
// 		"religion": 328,
// 		"address_detail": "69/803 หมู่ที่ 8  บางกระสอ",
// 		"sub_district": "",
// 		"district": "เมืองนนทบุรี",
// 		"province": "นนทบุรี",
// 		"country": "TH",
// 		"postal_code": "11000",
// 		"hash_code": null,
// 		"ethnicity": 341
// },
// 	"benefits": [
// 	{
// 		"employee_id": "00600724",
// 		"type": "พนักงานการไฟฟ้านครหลวงที่เกษียณอายุ โดยมีอายุงานมากกว่า 25 ปี นับจากวันที่เริ่มงาน",
// 		"code": "MEA02",
// 		"start_date": "2007-10-01T00:00:00.000Z",
// 		"end_date": "2047-10-01T00:00:00.000Z",
// 		"org_payment_method_uuid": "01h4qrkkqe8kb1kxyjf7cs83bf",
// 		"payment_method_id": 377,
// 		"mas_plan_id": 311
// 	}
// ]
// }

export interface MEABenefits {
	employee_id: string;
	type: string;
	code: string;
	start_date: string;
	end_date: string;
	org_payment_method_uuid: string;
	payment_method_id: number;
	mas_plan_id: number;
}


// Unified interface for Person
export interface MEAPerson {
	gender: number;
	marital_status: number;
	title: number;
	employee_id: string;
	prefix_code: string;
	prefix: string;
	first_name: string;
	last_name: string;
	gender_code: string;
	birth_date: string; // Use YYYYMMDD format
	marital_status_code: string;
	nationality: number;
	effective_start_date?: string; // Optional for Family
	termination_date?: string; // Optional for Family
	termination_reason?: string; // Optional for Family
	department_code?: string;
	position_code_c?: string;
	position_name_c?: string;
	position_abbr_c?: string;
	cost_center_code?: string;
	position_code_s?: string;
	position_name_s?: string;
	position_abbr_s?: string;
	employment_start_date?: string; // Optional for Family
	termination_reason_code?: string; // Optional for Family
	religion?: number; // Optional for Family
	ethnicity?: number; // Optional for Family
	address_detail?: string;
	sub_district?: string;
	district?: string;
	province?: string;
	country?: string;
	postal_code?: string;
	hash_code?: string | null;
}

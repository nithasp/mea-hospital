import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { IDropdownItem } from "./IDropdownItem";

export interface ISuggestion {
	amount: number;
	citizen_id: string;
	created_date: string;
	created_name: string;
	detail: string;
	id: number;
	name: string;
	suggestion_date: string;
	suggestion_type: IDropdownItem;
	suggestion_type_id: number;
	// TODO: update text from get suggestion list
	forwarding_person: number;
	forwarding_person_text: string;
	patient_code: string;
	status: number;

	employee: IEmployee;
	patient: IPatient;
}

const ex = {
	amount: 2020,
	citizen_id: "0987654321123",
	created_date: "2023-10-11T06:47:54Z",
	created_name: "",
	detail: "การดำรงชีวิตหลังเสียแขน2",
	forwarding_person: 3,
	forwarding_person_text: "",
	id: 1,
	name: "สมศรี มาบุญแก้ไข",
	patient_code: "1",
	status: 2,
	suggestion_date: "2023-09-29",
	suggestion_type: {
		id: 1,
		name: "ให้คำปรึกษาภายใน"
	}
};

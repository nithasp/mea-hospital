export interface IPatient {
	address: string;
	age: string;
	citizen_id: string;
	mobile: string;
	name: string;
	patient_code: string;
	patient_id: number; // TODO: in payload create use 'id'
	position: string; // TODO: 'position' don't have in payload create
	sex: string;
	working_status: string;

	forwarding_person: number;
	relationships: number;

	// address: "",
	// age: "20",
	// citizen_id: "123412122",
	code?: string;
	id?: number;
	// mobile: "",
	// name: "นางสาว AB",
	// position: "",
	// sex: "หญิง",
	// working_status: ""
}

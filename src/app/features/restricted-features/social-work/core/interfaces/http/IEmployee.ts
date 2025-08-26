export interface IEmployee {
	address: string;
	age: string;
	birthday: string;
	branch: string;
	citizen_id: string;
	department: string;
	discipline: string;
	division: string;
	divisionId: number;
	employee_id: number; // TODO: in payload create use 'id'
	employee_code: string;
	ethnicity: string;
	identification_number: string;
	marital_status: string;
	mobile: string;
	name: string;
	nationality: string;
	position: string;
	religion: string;
	section: string;
	sex: string;
	work_period: string;
	working_status: string;
	id?: number;
	code?: string;
}

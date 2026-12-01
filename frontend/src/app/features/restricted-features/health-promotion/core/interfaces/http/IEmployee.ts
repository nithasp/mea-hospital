export interface IEmployee {
	address_th: string;
	age: number;
	birthday: string;
	branch_th: string;
	citizen_id: string;
	department_th: string;
	discipline_th: string;
	division_th: string;
	ethnicity_th: string;
	id: number;
	identification_number: string;
	marital_status_th: string;
	mea_coin: number;
	mobile: string;
	name_th: string;
	nationality_th: string;
	picture: string;
	position_th: string;
	religion_th: string;
	section_th: string;
	sex_th: string;
	work_period: string;
	working_status_th: string;
}

export interface IEmployeeExercise {
	amount: number;
	choice_status: string;
	title_th: string;
	unit_th: string;
}

export interface IEmployeeHealth {
	alert: string;
	amount: number;
	detail: string;
	title_th: string;
	unit_th: string;
}

export interface IEmployeeRedeemReward {
	change_reward_date: string;
	mea_coin: number;
	reward: string;
}

export interface IEmployeeInfo {
	citizen_id: string;
	department: string;
	division: string;
	employee_code: string;
	healthy_score: number;
	id: number;
	name: string;
	phone: string;
	sex: string;
}

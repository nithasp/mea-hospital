export interface ITeamList {
	activity: string;
	create_by: string;
	create_date: string;
	division: string;
	id: number;
	picture: string;
	team_name: string;
	total: number;
	update_at: string;
  isEdit: boolean;
}

export interface ITeamLog {
	healthy_score: number;
	id: number;
	name: string;
	rank: number;
	total: number;
}

export interface IHealthTeamEmployee {
	department: string;
	division: string;
	name: string;
	healthy_score: number;
	id: number;
}

export interface IHealthTeamDetail {
	department: string;
	division: string;
	id: number;
	picture: string;
	slogan: string;
	team_name: string;
	total_user: number;
	user: IHealthTeamEmployeeUser[];
}

export interface IHealthTeamEmployeeUser {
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

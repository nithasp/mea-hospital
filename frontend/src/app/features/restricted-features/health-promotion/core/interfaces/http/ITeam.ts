export interface IHealthTeam {
	department: string;
  department_id: number;
	division: string;
  division_id: number;
	id: number;
	picture: string;
	slogan: string;
	team_name: string;
	total_user: number;
	user: IHealthTeamUser[];
}

export interface IHealthTeamUser {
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

export interface IHealthRewardHistory {
	id: number;
	receive_date: string; // date
	employee_code: string;
	employee_name: string;
	employee_division: string;
	send_to: string;
	send_date: string; // date
	sender: string;
	status: number;
}

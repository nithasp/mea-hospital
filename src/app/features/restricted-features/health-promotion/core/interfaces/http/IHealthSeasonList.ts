export interface IHealthSeasonList {
	average_mission: number;
	end_date: Date | string;
	id: number;
	picture: string;
	season_type: SeasonType;
	start_date: Date | string;
	status: number;
	total_person_team: number;
	update_at: Date | string;
	create_at: Date | string;
	title: string;
	amount: number;
	create_by: string;
  start_publish_time: string;
  end_publish_time: string;
}

export interface SeasonType {
	id: number;
	name: string;
}

// export interface Status {
// 	id: number;
// 	StatusTh: string;
// 	StatusEn: string;
// }

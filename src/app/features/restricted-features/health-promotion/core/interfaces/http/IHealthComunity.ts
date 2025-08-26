import { IDivision } from "./IDivision";
import { IBusinessType, IMissionCondition, Status } from "./IHealthMissionList";
import { IMemberLevel } from "./IMemberLevel";
import { IMissionRewardType } from "./IMissionRewardType";
import { IRewardCondition } from "./IRewardCondition";
import { IRewardType } from "./IRewardDelivery";
import { ISeasonType } from "./ISeasonType";
import { ISpecialOfficer } from "./ISpecialOfficer";
import { IStatus } from "./IStatus";

export interface IHealthComunity {
	// Health Season Detail
	title_th: string;
	title_en: string;
	title_: string;
	description_th: string;
	description_en: string;
	description: string;
	start_date: string;
	end_date: string;
	season_type_id: number; //1=เดี่ยว, 2=แผนก ,3=ทีม
	season_type: ISeasonType;
	start_publish_time: string;
	end_publish_time: string;
	picture: number | string; // id ของภาพ ได้มาตอนอัพโหลด
	status: IStatus;
	status_id: number;
	status_name: string;
	total_person_team: number; // คน/ทีม จำนวนผู้เข้าร่วมขั้นต่ำ
	average_of_missions: number;
	leader_joins: number | boolean; // 1 = true , 2= false
	join: number | boolean; // 1= true , 2= false
	divisionList: IDivision[]; // id ของ division
	divisionList_id: number[];
	// select health mission
	mission_id: number;
	member_level: number[];
	member_level_name: string[];
	special_officer: number[];
	average_mission: number;
	type_reward: IMissionRewardType;
	reward_type: IMissionRewardType;
	mission_type_reward: IMissionRewardType;
	amount_coin: number;
	mission_condition: IMissionCondition;
	mission_condition_id: number;
	mission_condition_name: string;
	mission_condition_counting_unit: string;
	business_type: IBusinessType;
	business_type_id: number;
	business_type_name: string;
	title: string;
	detail: string;

	// select health reward
	reward_condition_id: number;
	reward_id: number;
	running_no: string;
	amount: number;
	amount_stock: number;
	mea_coin: number;
	name: string;
	reward_type_id: number;
	treasury_status: number;
	unique_index: number;
	start_index: number;
	end_index: number;
	reward_index: number;
	healthy_score_start: number;
	healthy_score_end: number;
	reward_status: string;

	// other
	create_by: string;
	create_date: string | Date;
	id: number;
	update_at: string;
	is_edit_picture: boolean;

	// season detail
	join_reward: IJoinReward[];
	join_season: IJoinSeason[];
	season: ISeason;
}

export interface IReward {
	amount: number;
	amount_stock: number;
	description_th: string;
	id: number;
	mea_coin: number;
	name: string;
	picture: string;
	reward_type: IRewardType | IMissionRewardType;
	running_no: string;
	status: string;
	treasury_status: number;
	update_at: string | Date;
}

export interface IJoinReward {
	end_index: number;
	healthy_score_end: number;
	healthy_score_start: number;
	id: number;
	reward: IReward;
	reward_condition: IRewardCondition;
	reward_index: number;
	start_index: number;
	unique_index: number;
}

interface IMission {
	amount: number;
	amount_coin: number;
	business_type: IBusinessType;
	create_by: string;
	create_date: string | Date;
	detail: string;
	id: number;
	mission_condition: IMissionCondition;
	picture: string;
	status: Status;
	title: string;
	type_reward: IRewardType | IMissionRewardType;
	update_at: string | Date;
}
export interface IJoinSeason {
	amount: number;
	amount_coin: number;
	average_mission: number;
	id: number;
	member_level: IMemberLevel[];
	mission: IMission;
	special_officer: ISpecialOfficer[];
	type_reward: IMissionRewardType;
}

export interface ISeason {
	average_of_missions: number;
	description: string;
	divisionList: IDivision[];
	end_date: string | Date;
	end_publish_time: string;
	id: number;
	join: number | boolean;
	leader_joins: number | boolean;
	picture: string | number;
	season_type: ISeasonType;
	start_date: string | Date;
	start_publish_time: string;
	status: IStatus;
	title: string;
	total_person_team: number;
}

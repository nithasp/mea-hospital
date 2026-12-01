import { concatDateTime, formatDate } from "@shared/functions/date.functions";

import { IDivision } from "../../interfaces/http/IDivision";
import { AddHealthSeasonTabFormModel } from "../forms/add-health-season-tab.form";

interface SeasonData {
	title_th: string;
	description_th: string;
	start_date: Date | string;
	end_date: Date | string;
	season_type_id: number;
	start_publish_time: Date | string;
	end_publish_time: Date | string;
	picture: number | string | undefined;
	status: number;
	total_person_team: number;
	average_of_missions: number;
	leader_joins: number;
	join: number;
	divisionList: number[] | IDivision[];
	is_edit_picture: boolean;
}

interface JoinSeason {
	mission_id: number;
	member_level: number[];
	special_officer: number[];
	average_mission: number;
}

interface JoinReward {
	reward_condition_id: number;
	reward_id: number;
	unique_index: number;
	start_index: number;
	end_index: number;
	reward_index: number;
	healthy_score_start: number;
	healthy_score_end: number;
}

class SeasonDataView {
	title_th: string;
	description_th: string;
	start_date: Date | string;
	end_date: Date | string;
	season_type_id: number;
	start_publish_time: Date | string;
	end_publish_time: Date | string;
	picture: number | string;
	status: number;
	total_person_team: number;
	average_of_missions: number;
	leader_joins: number;
	join: number;
	divisionList: number[] | IDivision[];
	is_edit_picture: boolean;
}

export class AddHealthSeasonPayload {
	season: SeasonData;
	join_season: JoinSeason[];
	join_reward: JoinReward[];

	static buildPayload(): AddHealthSeasonPayload {
		const payload = new AddHealthSeasonPayload();

		return payload;
	}

	mapSeasonData(formData: AddHealthSeasonTabFormModel) {
		this.season = this.mapFormtoViewModel(formData);
	}

	convertDateTime(dateString: string) {
		const date = new Date(dateString);
		const formattedDate = date.toISOString().replace("T", " ").replace("Z", "");
		return formattedDate;
	}

	mapFormtoViewModel(formData: AddHealthSeasonTabFormModel) {
		const viewData = new SeasonDataView();
		viewData.title_th = formData.title_th;
		viewData.description_th = formData.description_th;
		viewData.start_date = formData.start_date ? formatDate(formData.start_date) : "";
		viewData.end_date = formData.end_date ? formatDate(formData.end_date) : "";
		viewData.season_type_id = formData.season_type_id;
		viewData.start_publish_time = this.convertDateTime(
			concatDateTime(String(formData.start_date), formData.start_publish_time)
		);
		viewData.end_publish_time = this.convertDateTime(
			concatDateTime(String(formData.end_date), formData.end_publish_time)
		);
		viewData.picture = formData.picture;
		viewData.status = formData.status_id;
		viewData.total_person_team = formData.total_person_team;
		viewData.average_of_missions = formData.average_of_missions;
		viewData.leader_joins = formData.leader_joins ? 1 : 2;
		viewData.join = formData.join ? 1 : 2;
		viewData.divisionList = formData.divisionList_id;
		viewData.is_edit_picture = false;
		return viewData;
	}

	mapHealthMissionData(missionList: any) {
		this.join_season = missionList.map((data: any) => ({
			id: data.id,
			mission_id: data.mission_id,
			member_level: data.member_level,
			special_officer: data.special_officer,
			average_mission: data.average_mission,
			insert: data.id ? false : true
		}));
	}

	mapHealthRewardData(rewardList: any) {
    this.join_reward = rewardList.map((data: any) => ({
			id: data.id,
			reward_condition_id: data.reward_condition_id,
			reward_id: data.reward_id,
      unique_index: data.reward_condition_id === 1 ? data.unique_index : 0,
      start_index: data.reward_condition_id === 2 ? data.start_index : 0,
      end_index: data.reward_condition_id === 2 ? data.end_index : 0,
      reward_index: data.reward_condition_id === 3 ? data.reward_index : 0,
      healthy_score_start: data.reward_condition_id === 4 ? data.healthy_score_start : 0,
      healthy_score_end: data.reward_condition_id === 4 ? data.healthy_score_end : 0,
			insert: data.id ? false : true
		}));
	}

	isChangePicture(isChange: boolean = false, picture_id?: number | string) {
		this.season = {
			...this.season,
			is_edit_picture: isChange,
			picture: isChange ? picture_id : undefined
		};
	}

  mapSeasonDataStatusChange(formData: any) {
		this.season = this.mapFormtoViewModelStatusChange(formData);
	}
  mapFormtoViewModelStatusChange(formData: any) {
		const viewData = new SeasonDataView();
		viewData.title_th = formData.title_th;
		viewData.description_th = formData.description_th;
		viewData.start_date = formData.start_date ? formatDate(formData.start_date) : "";
		viewData.end_date = formData.end_date ? formatDate(formData.end_date) : "";
		viewData.season_type_id = formData.season_type_id;
		viewData.start_publish_time = this.convertDateTime(
			concatDateTime(String(formData.start_date), formData.start_publish_time)
		);
		viewData.end_publish_time = this.convertDateTime(
			concatDateTime(String(formData.end_date), formData.end_publish_time)
		);
		viewData.picture = formData.picture;
		viewData.status = formData.status;
		viewData.total_person_team = formData.total_person_team;
		viewData.average_of_missions = formData.average_of_missions;
		viewData.leader_joins = formData.leader_joins ? 1 : 2;
		viewData.join = formData.join ? 1 : 2;
		viewData.divisionList = formData.divisionList_id;
		viewData.is_edit_picture = false;
		return viewData;
	}
}

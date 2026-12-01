import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHealthComunity, IJoinReward, IJoinSeason, ISeason } from "../interfaces/http/IHealthComunity";

export class HealthSeasonDetailViewModel extends ConcurrencyRequest {
	join_reward: IJoinReward[];
	join_season: IJoinSeason[];
	season: ISeason;
	static mapFromHttpModel(httpData: IHealthComunity): HealthSeasonDetailViewModel {
		const viewData = new HealthSeasonDetailViewModel();
		viewData.join_reward = httpData.join_reward;
		viewData.join_season = httpData.join_season;
		viewData.season = httpData.season;
		return viewData;
	}
}

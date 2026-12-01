import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ITeamLog } from "../interfaces/http/IHealthTeam";

export class TeamLogModel extends ConcurrencyRequest {
	healthy_score: number;
	id: number;
	name: string;
	rank: number;
	total: number;

	static mapFromHttpModel(httpData: ITeamLog): TeamLogModel {
		const viewData = new TeamLogModel();
		viewData.healthy_score = httpData.healthy_score;
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.rank = httpData.rank;
		viewData.total = httpData.total;
		return viewData;
	}
}

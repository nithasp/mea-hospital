import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IMemberLevelList } from "../interfaces/http/ISetting";

export class MemberLevelListModel extends ConcurrencyRequest {
	detail: string;
  id: number;
  name: string

	static mapFromHttpModel(httpData: IMemberLevelList): MemberLevelListModel {
		const viewData = new MemberLevelListModel();
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
    viewData.name = httpData.name;
		return viewData;
	}
}
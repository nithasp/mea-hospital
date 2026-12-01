import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IMemberLevelCondition, IMemberLevelDetail } from "../interfaces/http/ISetting";

export class MemberLevelDetailModel extends ConcurrencyRequest {
  conditions: IMemberLevelCondition[]
  detail: string
  id: number
  name: string

	static mapFromHttpModel(httpData: IMemberLevelDetail): MemberLevelDetailModel {
		const viewData = new MemberLevelDetailModel();
    viewData.conditions = httpData.conditions;
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
    viewData.name = httpData.name;
		return viewData;
	}
}
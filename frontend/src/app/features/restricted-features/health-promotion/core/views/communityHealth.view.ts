import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ICommunityHealth } from "../interfaces/http/ICommunityHealth";
import { formatThaiCitizenID } from "@shared/functions";

export class communityHealthViewModel extends ConcurrencyRequest {
	bmi: number;
	division: string;
	employee_code: string;
  employee_name: string;
  sex: string;
  citizen_id: string;
  tel: string;
	happines_score: number;
	healthy_score: number;
	id: number;
	mea_coin: number;
	name_th: string;

	static mapFromHttpModel(httpData: ICommunityHealth): communityHealthViewModel {
		const viewData = new communityHealthViewModel();
		viewData.bmi = httpData.bmi;
		viewData.division = httpData.division;
		viewData.employee_code = httpData.employee_code;
    viewData.employee_name = httpData.employee_name;
    viewData.sex = httpData.sex;
    viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
    viewData.tel = httpData.tel;
		viewData.happines_score = httpData.happines_score;
		viewData.healthy_score = httpData.healthy_score;
		viewData.id = httpData.id;
		viewData.mea_coin = httpData.mea_coin;
		viewData.name_th = httpData.name_th;
		return viewData;
	}
}

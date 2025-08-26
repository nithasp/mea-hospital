import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IChronicDiseaseMaster } from "@shared/models/interfaces/http/IChronicDiseaseMaster";

export class ChronicDiseaseMasterViewModel extends ConcurrencyRequest {
	id: number | null;
	english_name: string;
	regional_name: string | null;
	is_active: number;

	static mapFromHttpModel(httpData: IChronicDiseaseMaster): ChronicDiseaseMasterViewModel {
		const viewData = new ChronicDiseaseMasterViewModel();
		viewData.id = httpData.id;
		viewData.english_name = httpData.english_name;
		viewData.regional_name = httpData.regional_name;
		viewData.is_active = httpData.is_active;
		return viewData;
	}
}

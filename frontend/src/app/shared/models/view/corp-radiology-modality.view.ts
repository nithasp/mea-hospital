import { ICorpRadiologyModality } from "../interfaces/http/ICorpRadiologyModality";

export class CorpRadiologyModalityViewModel {
	id: number;
	modality_id: string;
	modality_name: string;
	modality_desc: string;
	ris_code: string;
	connect_to_ris: boolean | string;
	module: string;
	type: string;
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: ICorpRadiologyModality): CorpRadiologyModalityViewModel {
		const viewData = new CorpRadiologyModalityViewModel();
		viewData.id = httpData.id;
		viewData.modality_id = httpData.modality_id;
		viewData.modality_name = httpData.modality_name;
		viewData.modality_desc = httpData.modality_desc;
		viewData.ris_code = httpData.ris_code;
		viewData.connect_to_ris = httpData?.connect_to_ris == "Y";
		viewData.module = httpData.module;
		viewData.type = httpData.type;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

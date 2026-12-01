import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPatientOrderFavorite } from "../interfaces/http/IPatientOrderFavorite";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { PatientOrderMedicationViewModel } from "./patient-order-medication.view";
import { IPatientOrderRadiology } from "../interfaces/http/IPatientOrderRadiology";
import { IPatientOrderLab } from "../interfaces/http/IPatientOrderLab";
import { IPatientOrderProcedure } from "../interfaces/http/IPatientOrderProcedure";
import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { PatientOrderNutritionViewModel } from "./patient-order-nutrition.view";

export class PatientOrderFavoriteViewModel extends ConcurrencyRequestV2 {
  order_no: number;
	favorite_name: string;
	is_favorite: boolean;
	radiology: IPatientOrderRadiology[];
	lab: IPatientOrderLab[];
	procedure: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: PatientOrderMedicationViewModel[];
  nutrition: PatientOrderNutritionViewModel[];
  item_names?: string[];
  item_names_local?: string[];

	static mapFromHttpModel(httpData: IPatientOrderFavorite): PatientOrderFavoriteViewModel {
		const viewData = new PatientOrderFavoriteViewModel();

		viewData.order_no = httpData.order_no;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.favorite_name = httpData.favorite_name;
		viewData.is_favorite = httpData.is_favorite;
		viewData.radiology = httpData?.radiology ?? [];
		viewData.lab = httpData?.lab ?? [];
		viewData.procedure = httpData?.service ?? [];
		viewData.supply = httpData?.supply ?? [];
		viewData.medication = httpData?.medication
			? httpData.medication.map(row => PatientOrderMedicationViewModel.mapFromHttpModel(row))
			: [];
    viewData.nutrition = httpData?.nutrition
			? httpData.nutrition.map(row => PatientOrderNutritionViewModel.mapFromHttpModel(row))
			: [];

    viewData.item_names = [
      ...viewData.radiology?.map(row => row?.radiology_id?.item_name_english),
      ...viewData.lab?.map(row => row?.lab_item_id?.item_name_english),
      ...viewData.procedure?.map(row => row?.service_id?.item_name_english),
      ...viewData.supply?.map(row => row?.supply_master?.item_name_english),
      ...viewData.medication?.map(row => row?.drug_item_id?.item_name),
      ...viewData.nutrition?.map(row => row?.nutrition_item?.item_name_english),
    ];
    
    viewData.item_names_local = [
      ...viewData.radiology?.map(row => row?.radiology_id?.item_name_local),
      ...viewData.lab?.map(row => row?.lab_item_id?.item_name_local),
      ...viewData.procedure?.map(row => row?.service_id?.item_name_local),
      ...viewData.supply?.map(row => row?.supply_master?.item_name_local),
      ...viewData.medication?.map(row => row?.drug_item_id?.item_name_local),
      ...viewData.nutrition?.map(row => row?.nutrition_item?.item_name_local),
    ];

		return viewData;
	}
}

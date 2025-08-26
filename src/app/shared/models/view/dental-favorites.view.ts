import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IDentalFavorites } from "../interfaces/http/IDentalFavorites";
import { DentalTreatmentViewModel } from "./dental-treatment.view";

export class DentalFavoritesViewModal extends ConcurrencyRequestV2 {
  
  favorite_name:string;
  dental_treatment: DentalTreatmentViewModel[];
  favorite_id: number;

  static mapFromHttpModel(httpData: IDentalFavorites): DentalFavoritesViewModal {
    const viewData = new DentalFavoritesViewModal();
    viewData.id = httpData?.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;
    viewData.favorite_id = httpData.id;
    viewData.favorite_name = httpData.favorite_name;
    viewData.dental_treatment = httpData.dental_treatment?.map(dental => DentalTreatmentViewModel.mapFromHttpModel(dental));

    return viewData;
}
}
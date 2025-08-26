import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IGenericName } from "../interfaces/http/IGenericName";

export class GenericNameViewModel extends ConcurrencyRequestV2 {
  generic_name: string;
  generic_name_local: string;

  static mapFromHttpModel(httpData: IGenericName): GenericNameViewModel {
    const viewData = new GenericNameViewModel();

    viewData.id = httpData.id;
    viewData.is_active = httpData.is_active;
    viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.created_by = httpData.created_by;
    viewData.created_by_name = httpData.created_by_name;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.updated_by = httpData.updated_by;
    viewData.updated_by_name = httpData.updated_by_name;

    viewData.generic_name = httpData.generic_name;
    viewData.generic_name_local = httpData.generic_name_local;

    return viewData;
  }
}

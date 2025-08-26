import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IScheduleMasterStaff } from "../interfaces/http/IScheduleMasterStaff";
import { IEnumV2 } from "../interfaces/base/IEnumV2";

export class EnumV2ViewModel {
  id: number;
  name: string;
  name_local: string;
  sequence: number;
  enum_type: string;
  is_active: number;
  created_at: string;
  created_by: string;
  created_by_name: string;
  updated_at?: string;
  updated_by?: string;
  updated_by_name?: string;
  deleted_at?: string;
  deleted_by?: string;
  deleted_by_name?: string;

  static mapFromHttpModel(httpData: IEnumV2): EnumV2ViewModel {
    const viewData = new EnumV2ViewModel();

    viewData.id = httpData.id;
    viewData.is_active = httpData.is_active;
    viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.created_by = httpData.created_by;
    viewData.created_by_name = httpData.created_by_name;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.updated_by = httpData.updated_by;
    viewData.updated_by_name = httpData.updated_by_name;

    viewData.name = httpData.name;
    viewData.name_local = httpData?.name_local ?? httpData.name;
    viewData.sequence = httpData.sequence;
    viewData.enum_type = httpData.enum_type;

    return viewData;
  }
}

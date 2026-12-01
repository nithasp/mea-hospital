import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class AttachmentV2ViewModel extends ConcurrencyRequestV2 {
  file_path: string;
  file_name: string;
  original_file_name: string;
  thumbnail_file_name: string;
  module: string;
  type: string;
  thumbnail_path: string;
  parent_id: number;

  static mapFromHttpModel(httpData: IAttachmentV2): AttachmentV2ViewModel {
    const viewData = new AttachmentV2ViewModel();

    viewData.id = httpData.id;
    viewData.is_active = httpData.is_active;
    viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.created_by = httpData.created_by;
    viewData.created_by_name = httpData.created_by_name;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
    viewData.updated_by = httpData.updated_by;
    viewData.updated_by_name = httpData.updated_by_name;

    viewData.file_path = httpData.file_path;
    viewData.file_name = httpData.file_name;
    viewData.original_file_name = httpData.original_file_name;
    viewData.thumbnail_file_name = httpData.thumbnail_file_name;
    viewData.module = httpData.module;
    viewData.type = httpData.type;
    viewData.thumbnail_path = httpData.thumbnail_path;
    viewData.parent_id = httpData.parent_id;

    return viewData;
  }
}


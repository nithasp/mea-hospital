import { NurseStationViewModel } from "../view/nurse-station.view";

export class ScheduleMasterCreateStationPayload {
  department_name: string;
  department_uuid: string;
  hospital_name: string;
  hospital_uuid: string;
  station_name: string;
  station_uuid: string;
  station_id: string;

  static mapFromViewModel(viewData: NurseStationViewModel): ScheduleMasterCreateStationPayload {
    const payload = new ScheduleMasterCreateStationPayload();

    payload.department_name = viewData.departmentLabel;
    payload.department_uuid = viewData.departmentId;
    payload.hospital_name = viewData.institutionLabel ?? ""
    payload.hospital_uuid = viewData.institutionId;
    payload.station_name = viewData.nurseStationName;
    payload.station_uuid = viewData.idUlid;
    payload.station_id = viewData.nurseStationCode;

    return payload;
  }
}
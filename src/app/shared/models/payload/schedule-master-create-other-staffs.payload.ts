import { ScheduleStatusEnum } from "@shared/enums/schedule-master.enum";
import { StaffListViewModel } from "../view/staff.view";

export class ScheduleMasterCreateOtherStaffsPayload {
  staff_uuid: string;
  staff_id: string;
  staff_name: string;
  role_id: number;
  role_name: string;
  schedule_status?: string;
  department_uuid: string;
  department_name: string;
  hospital_details: Array<{ uuid: string; name: string }>;
  department_details: Array<{ uuid: string; name: string }>;
  station_details: Array<{ uuid: string; name: string }>;
  is_active: number;

  static mapFromViewModel(viewData: StaffListViewModel): ScheduleMasterCreateOtherStaffsPayload {
    const payload = new ScheduleMasterCreateOtherStaffsPayload();

    payload.staff_uuid = viewData.idUlid;
    payload.staff_id = viewData.staffId;
    payload.staff_name = viewData.fullName;
    payload.hospital_details = viewData.staffPostions?.map(row => ({ uuid: row.institutionId, name: row.institutionName })) ?? [];
    payload.department_details = viewData.departments?.map(row => ({ uuid: row.idUlid, name: row.title }));
		if(viewData.loginLocation?.msoNurseStationIdUlid) payload.station_details = [{ uuid: viewData.loginLocation?.msoNurseStationIdUlid, name: "" }];
    payload.role_id = viewData.medicalPartyTypeId;
    payload.role_name = viewData.medicalPartyTypeLabel;
    payload.schedule_status = ScheduleStatusEnum.NO_PLAN;
    payload.is_active = Number(viewData.status);

    return payload;
  }
}

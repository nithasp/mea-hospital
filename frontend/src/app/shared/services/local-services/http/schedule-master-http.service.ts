import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
  IScheduleAppointmentFilters,
  IScheduleMasterFilters,
	IScheduleMasterStaffFilters,
	ISchedulePlanFilters
} from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IScheduleMasterStationFilters } from "@shared/models/interfaces/filters/IScheduleMasterStationFilters";
import { IScheduleAppointment, IScheduleHistoryLog } from "@shared/models/interfaces/http/IScheduleAppointment";
import { ScheduleMasterCreateOtherStaffsPayload } from "@shared/models/payload/schedule-master-create-other-staffs.payload";
import {
	ScheduleMasterSchedulePayload,
	SchedulerPlanDetailEditPayload
} from "@shared/models/payload/schedule-master-schedule.payload";
import { IScheduledMasterStation } from "@shared/models/interfaces/http/IScheduledMasterStation";
import { IScheduleMasterAptSummaryCount } from "@shared/models/interfaces/http/IScheduleMasterAptSummaryCount";
import { IScheduleMasterSchedule } from "@shared/models/interfaces/http/IScheduleMasterSchedule";
import { IScheduleMasterStaff } from "@shared/models/interfaces/http/IScheduleMasterStaff";
import { ScheduleMasterCreateStationPayload } from "@shared/models/payload/schedule-master-create-station.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IAppointmentManagement } from "@shared/models/interfaces/http/IAppointmentManagement";
import { setFilter } from "@shared/functions";

@Injectable()
export class ScheduleMasterHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getDoctorStaffList(filters: IScheduleMasterStaffFilters = {}): Observable<IDataV2<IScheduleMasterStaff>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduleMasterStaff>>>(`schedule-info/doctor/doctor_list`, filters)
			.pipe(map(response => response.data));
	}

	getOtherMedicalStaffList(filters: IScheduleMasterStaffFilters = {}): Observable<IDataV2<IScheduleMasterStaff>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduleMasterStaff>>>(`staff-detail/list`, filters)
			.pipe(map(response => response.data));
	}

	getStationList(filters: IScheduleMasterStationFilters = {}): Observable<IDataV2<IScheduledMasterStation>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduledMasterStation>>>(`schedule-info/stations`, filters)
			.pipe(map(response => response.data));
	}

	updateDuty(id: number, payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-appointment/${id}/update`, payload)
			.pipe(map(response => response.data));
	}

	updateStationDuty(id: number, payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-station-appointment/${id}/update`, payload)
			.pipe(map(response => response.data));
	}

	checkAppointments(filters: any, isSchedule: boolean): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IScheduleMasterStaff>>>(`appointment/check-schedule/${isSchedule ? 'schedule' : 'plan'}`, filters)
			.pipe(map(response => response.data));
	}

	checkStationAppointments(filters: any, isSchedule: boolean): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IScheduledMasterStation>>>(`appointment/check-schedule/station/${isSchedule ? 'schedule' : 'plan'}`, filters)
			.pipe(map(response => response.data));
	}

	getScheduledAppointmentList(filters: IScheduleMasterStaffFilters): Observable<Array<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IScheduleAppointment>>>(`schedule-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

	getScheduledStation(filters: ISchedulePlanFilters): Observable<Array<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IScheduleAppointment>>>(`schedule-station-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

	addOtherStaffs(payload: ScheduleMasterCreateOtherStaffsPayload[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`staff-detail`, payload);
	}

	addOtherStation(payload: ScheduleMasterCreateStationPayload[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`schedule-info/station`, { stations: payload });
	}

	createDoctorSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`schedule-appointment/doctor`, payload)
			.pipe(map(response => response));
	}

	updateDoctorSchedule(payload: ScheduleMasterSchedulePayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-appointment`, payload)
			.pipe(map(response => response.data));
	}

	updateStationSchedule(payload: ScheduleMasterSchedulePayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-station-appointment`, payload)
			.pipe(map(response => response.data));
	}

	updateDoctorSchedulePlan(planId: number, payload: SchedulerPlanDetailEditPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-appointment/${planId}`, payload)
			.pipe(map(response => response.data));
	}

	updateStationSchedulePlan(planId: number, payload: SchedulerPlanDetailEditPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`schedule-station-appointment/${planId}`, payload)
			.pipe(map(response => response.data));
	}

	removeOtherStaffs(staffId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`staff-detail/${staffId}`);
	}

	removeStations(stationId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`schedule-info/station/${stationId}`);
	}

	deleteDoctorSchedule(scheduleId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`schedule-master/delete/${scheduleId}/schedule`, {})
			.pipe(map(response => response));
	}

	deleteStationSchedule(scheduleId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`schedule-master/delete/station/${scheduleId}/schedule`, {})
			.pipe(map(response => response));
	}

	getSchedulListByPage(filters: IScheduleMasterStaffFilters): Observable<IDataV2<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduleAppointment>>>(`schedule-appointment/list`, filters)
			.pipe(map(response => response.data));
	}

	getOverallAptCount(staffId: string): Observable<IBaseV2<IScheduleMasterAptSummaryCount>> {
		return this.baseGatewayHttpService.get<IBaseV2<IScheduleMasterAptSummaryCount>>(
			`schedule-appointment/summary-count/${staffId}`
		);
	}

	getOverallStationAptCount(id: string): Observable<IBaseV2<IScheduleMasterAptSummaryCount>> {
		return this.baseGatewayHttpService.get<IBaseV2<IScheduleMasterAptSummaryCount>>(
			`schedule-station-appointment/summary-count/${id}`
		);
	}

	getScheduleById(scheduleId: number): Observable<IBaseV2<IScheduleMasterSchedule>> {
		return this.baseGatewayHttpService.get<IBaseV2<IScheduleMasterSchedule>>(`schedule-appointment/${scheduleId}`);
	}

	getStationScheduleById(scheduleId: number): Observable<IBaseV2<IScheduleMasterSchedule>> {
		return this.baseGatewayHttpService.get<IBaseV2<IScheduleMasterSchedule>>(
			`schedule-station-appointment/${scheduleId}`
		);
	}

	createStationSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`schedule-station-appointment`, payload)
			.pipe(map(response => response));
	}

  getAllStaffScheduleMaster(filters: IScheduleMasterFilters): Observable<IDataV2<IScheduleMasterSchedule>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduleMasterSchedule>>>(`schedule-appointment/view/plan`, filters)
			.pipe(map(response => response.data));
	}

  getAllStationScheduleMaster(filters: IScheduleMasterFilters): Observable<IDataV2<IScheduleMasterSchedule>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IScheduleMasterSchedule>>>(`schedule-station-appointment/station/list`, filters)
			.pipe(map(response => response.data));
	}

  getAllSlotBaseAppointments(filters: IScheduleAppointmentFilters): Observable<IDataV2<IAppointmentManagement>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IAppointmentManagement>>>(`appointment/get`, filters)
			.pipe(map(response => response.data));
	}

	getScheduleHistoryLog(scheduleMaster: number, schedulePlanId?: number): Observable<Array<IScheduleHistoryLog>> {
		const payload: { scheduleMaster: number, schedulePlanId?: number } = { scheduleMaster };
		if(schedulePlanId) payload.schedulePlanId = schedulePlanId;
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<IScheduleHistoryLog>>>(
				`schedule-appointment/history`,
				setFilter({ scheduleMaster, schedulePlanId })
			)
			.pipe(map(response => response.data));
	}
}

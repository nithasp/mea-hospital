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
import { ScheduleMasterCreateOtherStaffsPayload } from "@shared/models/payload/schedule-master-create-other-staffs.payload";
import {
	ScheduleMasterSchedulePayload,
	SchedulerPlanDetailEditPayload
} from "@shared/models/payload/schedule-master-schedule.payload";
import { ScheduleMasterStationViewModal } from "@shared/models/view/scheduled-master-station.view";
import { ScheduleMasterCreateStationPayload } from "@shared/models/payload/schedule-master-create-station.payload";
import { ScheduleAppointmentViewModal, ScheduleHistoryLogViewModel } from "@shared/models/view/schedule-appointment.view";
import { ScheduleMasterAptSummaryCountViewModel } from "@shared/models/view/schedule-master-apt-summary-count.view";
import { ScheduleMasterScheduleViewModel } from "@shared/models/view/schedule-master-schedule.view";
import { ScheduleMasterStaffViewModel } from "@shared/models/view/schedule-master-staff.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ScheduleMasterHttpService } from "../http/schedule-master-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";

@Injectable()
export class ScheduleMasterWrapperService {
	constructor(
		private scheduleMasterHttpService: ScheduleMasterHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getDoctorStaffList(filters: IScheduleMasterStaffFilters = {}): Observable<IDataV2<ScheduleMasterStaffViewModel>> {
		return this.scheduleMasterHttpService.getDoctorStaffList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ScheduleMasterStaffViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getOtherMedicalStaffList(
		filters: IScheduleMasterStaffFilters = {}
	): Observable<IDataV2<ScheduleMasterStaffViewModel>> {
		return this.scheduleMasterHttpService.getOtherMedicalStaffList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ScheduleMasterStaffViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getStationList(filters: IScheduleMasterStationFilters = {}): Observable<IDataV2<ScheduleMasterStationViewModal>> {
		return this.scheduleMasterHttpService.getStationList(filters).pipe(
			map(response => {
				if (response.content) {
					const formattedContent = response.content.map(item => ScheduleMasterStationViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getStationListForAutoComplete(
		filters: IScheduleMasterStationFilters = {}
	): Observable<Array<AutoCompleteOption<ScheduleMasterStationViewModal>>> {
		return this.autocompleteService.getAutocompleteOptionsV2(this.getStationList(filters), item =>
			AutoCompleteOption.mapData<ScheduleMasterStationViewModal>(item, ["station_uuid"], ["station_name"])
		);
	}

	updateOnOffDuty(id: number, payload: any): Observable<any> {
		return this.scheduleMasterHttpService.updateDuty(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	updateStationOnOffDuty(id: number, payload: any): Observable<any> {
		return this.scheduleMasterHttpService.updateStationDuty(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	checkAppointment(filters: IScheduleMasterStaffFilters = {}, isSchedule: boolean): Observable<IDataV2<ScheduleMasterStaffViewModel>> {
		return this.scheduleMasterHttpService.checkAppointments(filters, isSchedule);
	}

	checkStationAppointment(filters: IScheduleMasterStaffFilters = {}, isSchedule: boolean): Observable<IDataV2<ScheduleMasterStationViewModal>> {
		return this.scheduleMasterHttpService.checkStationAppointments(filters, isSchedule);
	}

	getScheduledAppointmentList(filters: IScheduleMasterStaffFilters): Observable<Array<ScheduleAppointmentViewModal>> {
		return this.scheduleMasterHttpService.getScheduledAppointmentList(filters).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item));
				} else return res as any;
			})
		);
	}

	getScheduledStation(filters: ISchedulePlanFilters): Observable<Array<ScheduleAppointmentViewModal>> {
		return this.scheduleMasterHttpService.getScheduledStation(filters).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item, true));
				} else return res as any;
			})
		);
	}

	addOtherStaffs(payload: ScheduleMasterCreateOtherStaffsPayload[]): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.addOtherStaffs(payload);
	}

	addStation(payload: ScheduleMasterCreateStationPayload[]): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.addOtherStation(payload);
	}

	updateDoctorSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.updateDoctorSchedule(payload);
	}

	updateStationSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.updateStationSchedule(payload);
	}

	updateDoctorSchedulePlan(planId: number, payload: SchedulerPlanDetailEditPayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.updateDoctorSchedulePlan(planId, payload);
	}

	updateStationSchedulePlan(planId: number, payload: SchedulerPlanDetailEditPayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.updateStationSchedulePlan(planId, payload);
	}

	createDoctorSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.createDoctorSchedule(payload);
	}

	removeOtherStaffs(staffId: number): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.removeOtherStaffs(staffId);
	}

	removeStations(stationId: number): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.removeStations(stationId);
	}

	deleteDoctorSchedule(scheduleId: number): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.deleteDoctorSchedule(scheduleId);
	}

	deleteStationSchedule(scheduleId: number): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.deleteStationSchedule(scheduleId);
	}

	getSchedulListByPage(filters: IScheduleMasterStaffFilters): Observable<IDataV2<ScheduleAppointmentViewModal>> {
		return this.scheduleMasterHttpService.getSchedulListByPage(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getOverallAptCount(staffId: string): Observable<IBaseV2<ScheduleMasterAptSummaryCountViewModel>> {
		return this.scheduleMasterHttpService.getOverallAptCount(staffId).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = ScheduleMasterAptSummaryCountViewModel.mapFromHttpModel(response.data);
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

	getScheduleById(scheduleId: number): Observable<IBaseV2<ScheduleMasterScheduleViewModel>> {
		return this.scheduleMasterHttpService.getScheduleById(scheduleId).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = ScheduleMasterScheduleViewModel.mapFromHttpModel(response.data);
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

	getStationScheduleById(scheduleId: number): Observable<IBaseV2<ScheduleMasterScheduleViewModel>> {
		return this.scheduleMasterHttpService.getStationScheduleById(scheduleId).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = ScheduleMasterScheduleViewModel.mapFromHttpModel(response.data);
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

	getOverallStationAptCount(id: string): Observable<IBaseV2<ScheduleMasterAptSummaryCountViewModel>> {
		return this.scheduleMasterHttpService.getOverallStationAptCount(id).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = ScheduleMasterAptSummaryCountViewModel.mapFromHttpModel(response.data);
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

	createStationSchedule(payload: ScheduleMasterSchedulePayload): Observable<IBaseV2<string>> {
		return this.scheduleMasterHttpService.createStationSchedule(payload);
	}

	getAllStaffScheduleMaster(filters: IScheduleMasterFilters): Observable<IDataV2<ScheduleMasterScheduleViewModel>> {
		return this.scheduleMasterHttpService.getAllStaffScheduleMaster(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ScheduleMasterScheduleViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAllStationScheduleMaster(filters: IScheduleMasterFilters): Observable<IDataV2<ScheduleMasterScheduleViewModel>> {
		return this.scheduleMasterHttpService.getAllStationScheduleMaster(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ScheduleMasterScheduleViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

  getAllSlotBaseAppointments(filters: IScheduleAppointmentFilters): Observable<IDataV2<AppointmentManagementViewModel>> {
		return this.scheduleMasterHttpService.getAllSlotBaseAppointments(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => AppointmentManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getScheduleHistoryLog(scheduleMaster: number, schedulePlanId?: number): Observable<Array<ScheduleHistoryLogViewModel>> {
		return this.scheduleMasterHttpService.getScheduleHistoryLog(scheduleMaster, schedulePlanId).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleHistoryLogViewModel.mapFromHttpModel(item));
				} else return res as any;
			})
		);
	}
}

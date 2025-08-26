import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IAppointmentManagementFilters } from "@shared/models/interfaces/filters/IAppointmentManagementFilters";
import { IScheduleMasterStaffFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IAppointmentManagement } from "@shared/models/interfaces/http/IAppointmentManagement";
import { IAppointmentManagementBulkUpload } from "@shared/models/interfaces/http/IAppointmentManagementBulkUpload";
import { IScheduleAppointment } from "@shared/models/interfaces/http/IScheduleAppointment";
import { IAppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
import { IAppointmentManagementTempPatientPayload } from "@shared/models/payload/appointment-management-temp-patient.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IAppointmentHistory } from "@shared/models/interfaces/http/IAppointment";
import { IDoctorSchedule } from "@shared/models/interfaces/http/IDoctorSchedule";
import { IDoctorScheduleFilter } from "@shared/models/interfaces/filters/IDoctorScheduleFilter";

@Injectable()
export class AppointmentManagementHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAppointmentList(filters: IAppointmentManagementFilters = {}): Observable<IDataV2<IAppointmentManagement>> {
		return this.baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IAppointmentManagement>>>(
				`appointment/get`,
				filters,
				ErrorHandlerEnum.APPOINTMENT_MANAGEMENT_SCHEDULED_LIST
			)
			.pipe(map(response => response.data));
	}

	getAppointmentById(id: number): Observable<IAppointmentManagement> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IAppointmentManagement>>(`appointment/${id}`)
			.pipe(map(response => response.data));
	}

	createAppointmentForExistingPatient(payload: Array<IAppointmentManagementPayload>): Observable<any> {
		return this.baseGatewayHttpService.post<any>(`appointment`, payload).pipe(map(response => response.data));
	}

	createAppointmentForTempPatient(payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<any>(`temp-patient/appointment`, payload)
			.pipe(map(response => response.data));
	}

	reCreateAppointmentForTempPatient(id: number, payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<any>(`temp-patient/appointment/${id}/re-create`, payload)
			.pipe(map(response => response.data));
	}

	updateAppointmentOfExistingPatient(id: number, payload: IAppointmentManagementPayload): Observable<any> {
		return this.baseGatewayHttpService.patch<any>(`appointment/${id}`, payload).pipe(map(response => response.data));
	}

	updateAppointmentOfTempPatient(id: number, payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<any>(`temp-patient/appointment/${id}`, payload)
			.pipe(map(response => response.data));
	}

	cancelAppointment(id: number, payload: { note: string }): Observable<any> {
		return this.baseGatewayHttpService
			.patch<any>(`appointment/${id}/cancel`, payload)
			.pipe(map(response => response.data));
	}

	updateAppointment(
		id: number,
		payload: {
			appointment_status?: string;
			appointment_confirm_status?: number;
			doctor_uuid: string | null;
			doctor_name: string | null;
		}
	): Observable<any> {
		return this.baseGatewayHttpService.patch<any>(`appointment/${id}`, payload).pipe(map(response => response.data));
	}

	downloadAppointmentXlsx(filters: IAppointmentManagementFilters): Observable<any> {
		return this.baseGatewayHttpService.postXlsx(`appointment/excel`, filters).pipe(map(response => response));
	}

	checkAppointmentDuplication(
		doctorUuid: string,
		hospitalUuid: string,
		startDate: string,
		startTime: string,
		endTime: string
	): Observable<string> {
		return this.baseGatewayHttpService
			.get<IBaseV2<string>>(
				`appointment/check-schedule/schedule?doctor_uuid=${doctorUuid}&hospital_uuid=${hospitalUuid}&start_date=${startDate}&start_time=${startTime}&end_time=${endTime}`
			)
			.pipe(map(response => response.data));
	}

	checkAppointmentScheduleDuplicationDoctor(
		doctorUuid: string,
		hospitalUuid: string,
		startDate: string,
		startTime: string,
		endTime: string
	): Observable<Array<IAppointmentManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<IAppointmentManagement>>>(
				`appointment/check-schedule/duplicate?doctor_uuid=${doctorUuid}&hospital_uuid=${hospitalUuid}&service_date=${startDate}&start_time=${startTime}&end_time=${endTime}`
			)
			.pipe(map(response => response.data));
	}

	checkAppointmentScheduleDuplicationStation(
		stationUuid: string,
		hospitalUuid: string,
		startDate: string,
		startTime: string,
		endTime: string
	): Observable<Array<IAppointmentManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<IAppointmentManagement>>>(
				`appointment/check-schedule/duplicate/station?station_uuid=${stationUuid}&hospital_uuid=${hospitalUuid}&service_date=${startDate}&start_time=${startTime}&end_time=${endTime}`
			)
			.pipe(map(response => response.data));
	}

	printPatientAppointment(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`appointment/appointment-slip-print`, setFilter(filters));
	}

	getAppointmentUploadedRecords(filters: any, fileId: number): Observable<IDataV2<IAppointmentManagementBulkUpload>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IAppointmentManagementBulkUpload>>>(`bulk_upload/appointment/${fileId}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	deleteUploadedRecords(tempIds: number[]): Observable<any> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<any>>(`bulk_upload/appointment`, tempIds)
			.pipe(map(response => response.data));
	}

	deleteAllUploadedRecords(fileId: number): Observable<any> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<any>>(`bulk_upload/appointment/delete_all_errors/${fileId}`)
			.pipe(map(response => response.data));
	}

	migrateUploadedRecordsToAppointment(fileId: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`bulk_upload/appointment/temp/${fileId}`, {})
			.pipe(map(response => response));
	}

	getScheduledAppointmentList(filters: IScheduleMasterStaffFilters): Observable<Array<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IScheduleAppointment>>>(`schedule-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

	getScheduledAppointmentListByStations(filters: IScheduleMasterStaffFilters): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<any>>>(`schedule-station-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

  getAppointmentHistoryLogs(appointmentId: number) : Observable<IAppointmentHistory[]> {
    return this.baseGatewayHttpService
    .get<IBaseV2<Array<IAppointmentHistory>>>(`appointment/${appointmentId}/history`)
    .pipe(map(response => response.data));
  }

	getDoctorScheduleList(filters: IDoctorScheduleFilter): Observable<IDataV2<IDoctorSchedule>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IDoctorSchedule>>>(`appointment/check-doctors`, filters)
			.pipe(map(response => response.data));
	}
  rejectAppointment(id: number, payload: any): Observable<any> {
    return this.baseGatewayHttpService
      .patch<any>(`appointment/${id}/reject`, payload)
      .pipe(
        map(response => response.data),
      );
  }
}

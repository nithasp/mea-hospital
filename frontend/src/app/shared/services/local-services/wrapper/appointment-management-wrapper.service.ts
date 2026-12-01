import { forkJoin, map, Observable } from "rxjs";
import { parse } from "date-fns";

import { Injectable, Optional } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IAppointmentManagementFilters } from "@shared/models/interfaces/filters/IAppointmentManagementFilters";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IAppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
import { IAppointmentManagementTempPatientPayload } from "@shared/models/payload/appointment-management-temp-patient.payload";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { AppointmentManagementBulkUploadViewModel } from "@shared/models/view/appointment-management-bulk-upload.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";

import { AppointmentManagementHttpService } from "../http/appointment-management-http.service";
import { PatientHttpService } from "../http/patient-http.service";
import { AppointmentHistoryViewModel } from "@shared/models/view/appointment.view";
import { IAppointmentHistory } from "@shared/models/interfaces/http/IAppointment";
import { DoctorScheduleViewModel } from "@shared/models/view/doctor-schedule.view";
import { IDoctorScheduleFilter } from "@shared/models/interfaces/filters/IDoctorScheduleFilter";

@Injectable()
export class AppointmentManagementWrapperService {
	constructor(
		private _appointmentManagementHttpService: AppointmentManagementHttpService,
		@Optional() private _patientHttpService: PatientHttpService
	) {}

	private _currentSelectedExistingPatientData: PatientViewModel | undefined;

	set currentSelectedExistingPatientData(value: PatientViewModel | undefined) {
		this._currentSelectedExistingPatientData = value;
	}

	get currentSelectedExistingPatientData() {
		return this._currentSelectedExistingPatientData;
	}

	getAppointmentList(filters: IAppointmentManagementFilters): Observable<IDataV2<AppointmentManagementViewModel>> {
		return this._appointmentManagementHttpService.getAppointmentList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => AppointmentManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAppointmentManagementById(appointmentId: number, patientUuid: string) {
		return forkJoin([
			this._patientHttpService.getPatient(patientUuid),
			this._appointmentManagementHttpService.getAppointmentById(appointmentId)
		]).pipe(
			map(response =>
				AppointmentManagementViewModel.mapFromHttpModel({ ...response[1], patientDetailsFromPhp: response[0] })
			)
		);
	}

	getPatientData(patientUuid: string): Observable<PatientViewModel> {
		return this._patientHttpService
			.getPatient(patientUuid)
			.pipe(map(response => PatientViewModel.mapFromHttpModel(response)));
	}

	createAppointmentOfExistingPatient(payload: Array<IAppointmentManagementPayload>): Observable<any> {
		return this._appointmentManagementHttpService.createAppointmentForExistingPatient(payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	createAppointmentForTempPatient(payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this._appointmentManagementHttpService.createAppointmentForTempPatient(payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	reCreateAppointmentForTempPatient(id: number, payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this._appointmentManagementHttpService.reCreateAppointmentForTempPatient(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	updateAppointmentOfExistingPatient(id: number, payload: IAppointmentManagementPayload): Observable<any> {
		return this._appointmentManagementHttpService.updateAppointmentOfExistingPatient(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	updateAppointmentOfTempPatient(id: number, payload: IAppointmentManagementTempPatientPayload): Observable<any> {
		return this._appointmentManagementHttpService.updateAppointmentOfTempPatient(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	cancelAppointment(id: number, payload: { note: string }): Observable<any> {
		return this._appointmentManagementHttpService.cancelAppointment(id, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	confirmAppointment(id: number, doctor_uuid: string | null = null, doctor_name: string | null = null) {
		return this._appointmentManagementHttpService.updateAppointment(id, {
			appointment_confirm_status: 1,
      doctor_uuid,
      doctor_name
		});
	}

	downloadAppointmentXlsx(filters: IAppointmentManagementFilters): Observable<any> {
		return this._appointmentManagementHttpService.downloadAppointmentXlsx(filters);
	}

	checkAppointmentDuplication(
		stationUuid: string | null | undefined,
		doctorUuid: string | null | undefined,
		hospitalUuid: string,
		startDate: string,
		startTime: string,
		endTime: string
	): Observable<string> {
		return this._appointmentManagementHttpService
			.checkAppointmentDuplication(doctorUuid!, hospitalUuid, startDate, startTime, endTime)
			.pipe(
				map(response => {
					return response as any;
				})
			);
	}

	checkAppointmentScheduleDuplication(
		stationUuid: string | null | undefined,
		doctorUuid: string | null | undefined,
		hospitalUuid: string,
		startDate: string,
		startTime: string,
		endTime: string
	): Observable<Array<AppointmentManagementViewModel>> {
		return (
			doctorUuid
				? this._appointmentManagementHttpService.checkAppointmentScheduleDuplicationDoctor(
						doctorUuid,
						hospitalUuid,
						startDate,
						startTime,
						endTime
				  )
				: this._appointmentManagementHttpService.checkAppointmentScheduleDuplicationStation(
						stationUuid!,
						hospitalUuid,
						startDate,
						startTime,
						endTime
				  )
		).pipe(
			map(response => {
				if (response) {
					let formattedContent = response.map(item => AppointmentManagementViewModel.mapFromHttpModel(item));
					return formattedContent;
				} else return [];
			})
		);
	}

	printPatientAppointment(filters: { id: number; language: number }): Observable<
		IBaseV2<{
			pdf: any;
		}>
	> {
		return this._appointmentManagementHttpService.printPatientAppointment(filters);
	}

	getAppointmentUploadedRecords(
		filters: any,
		fileId: number
	): Observable<IDataV2<AppointmentManagementBulkUploadViewModel>> {
		return this._appointmentManagementHttpService.getAppointmentUploadedRecords(filters, fileId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						AppointmentManagementBulkUploadViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteUploadedRecords(tempIds: number[]): Observable<any> {
		return this._appointmentManagementHttpService.deleteUploadedRecords(tempIds);
	}

	deleteAllUploadedRecords(fileId: number): Observable<any> {
		return this._appointmentManagementHttpService.deleteAllUploadedRecords(fileId);
	}

	migrateUploadedRecordsToAppointment(fileId: number): Observable<any> {
		return this._appointmentManagementHttpService.migrateUploadedRecordsToAppointment(fileId);
	}

	getScheduledAppointmentList(filters: ISchedulePlanFilters): Observable<Array<ScheduleAppointmentViewModal>> {
		return this._appointmentManagementHttpService.getScheduledAppointmentList(filters).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item));
				} else return res as any;
			})
		);
	}

	getScheduledAppointmentListV2(filters: ISchedulePlanFilters): Observable<any> {
		return this._appointmentManagementHttpService.getScheduledAppointmentList(filters).pipe(
			map(events =>
				events.map(event => ({
					...event,
					service_date: new Date(event.service_date)
				}))
			)
		);
	}
	getScheduledAppointmentListByStationV2(filters: ISchedulePlanFilters): Observable<any> {
		return this._appointmentManagementHttpService.getScheduledAppointmentListByStations(filters).pipe(
			map(events =>
				events.map((event: any) => ({
					...event,
					service_date: parse(event.service_date, "dd-MM-yyyy", new Date()) // 13-06-2024 to 2024-06-13
				}))
			)
		);
	}

  getAppointmentHistoryLogs(appointmentId: number) : Observable<AppointmentHistoryViewModel[]> {
    return this._appointmentManagementHttpService.getAppointmentHistoryLogs(appointmentId)
    .pipe(
      map(res => {
				if (Array.isArray(res)) {
					return res.map(item => AppointmentHistoryViewModel.mapFromHttpModel(item));
				} else return res as any;
			})
    )
  }

  getDoctorScheduleList(filters: IDoctorScheduleFilter): Observable<IDataV2<DoctorScheduleViewModel>> {
		return this._appointmentManagementHttpService.getDoctorScheduleList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => DoctorScheduleViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}
  rejectAppointment(id: number, payload: any): Observable<any> {
    return this._appointmentManagementHttpService.rejectAppointment(id, payload).pipe(
      map(response => {
        return response;
      }),
    );
  
  }
  
}

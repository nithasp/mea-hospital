import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAppointment, IAppointmentVisit } from "@shared/models/interfaces/http/IAppointment";
import { IVisit } from "@shared/models/interfaces/http/IVisit";
import { AppointmentPayload, VisitCancelPayload, VisitPayload } from "@shared/models/payload/appointment.payload";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";

@Injectable()
export class AppointmentWrapperService {
	constructor(private appointmentHttpService: AppointmentHttpService) {}

	createAppointment(patientId: string, payload: { items: AppointmentPayload[] }): Observable<IAppointment> {
		return this.appointmentHttpService.createAppointment(patientId, payload).pipe(map(response => response));
	}

	createVisit(patientId: string, payload: { items: VisitPayload[] }): Observable<IVisit> {
		return this.appointmentHttpService.createVisit(patientId, payload).pipe(map(response => response));
	}

	generateVisitAgainstAppointment(appointmentId: string, payload: VisitPayload): Observable<IAppointmentVisit> {
		return this.appointmentHttpService.generateVisitAgainstAppointment(appointmentId, payload);
	}

	getAppointments(organizationId: string, filters: ICustomFilters): Observable<IPageableData<AppointmentViewModel>> {
		return this.appointmentHttpService.getAppointments(organizationId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response?.data;
				const data = items.map(item => AppointmentViewModel.mapForViewModel(item));
				return { ...pagination, items: data };
			})
		);
	}

	getVisits(organizationId: string, filters: ICustomFilters): Observable<IPageableData<VisitViewModel>> {
		return this.appointmentHttpService.getVisits(organizationId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response?.data;
				const data = items.map(item => VisitViewModel.mapForViewModel(item));
				return { ...pagination, items: data };
			})
		);
	}

	getVisitById(visitId: string, filters: ICustomFilters = {}): Observable<VisitViewModel> {
		return this.appointmentHttpService
			.getVisitById(visitId, filters)
			.pipe(map(response => response && VisitViewModel.mapForViewModel(response)));
	}

	getAppointmentPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.appointmentHttpService.getAppointmentPatientCount(organizationId, filters);
	}

	getVisitPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.appointmentHttpService.getVisitPatientCount(organizationId, filters);
	}

	getPatientAppointment(patientId: string, filters?: ICustomFilters) {
		return this.appointmentHttpService
			.getPatientAppointment(patientId, filters)
			.pipe(map(response => response.items.map(item => AppointmentViewModel.mapForViewModel(item))));
	}

	getPatientVisit(patientId: string, filters?: ICustomFilters) {
		return this.appointmentHttpService
			.getPatientVisit(patientId, filters)
			.pipe(map(response => response.items.map(item => VisitViewModel.mapForViewModel(item))));
	}

	cancelPatientAppointments(payload: VisitCancelPayload): Observable<{ status: boolean }> {
		return this.appointmentHttpService.cancelPatientVisits(payload);
	}

}

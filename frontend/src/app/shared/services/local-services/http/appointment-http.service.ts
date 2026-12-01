import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAppointment, IAppointmentVisit } from "@shared/models/interfaces/http/IAppointment";
import { IVisit } from "@shared/models/interfaces/http/IVisit";
import { AppointmentPayload, VisitCancelPayload, VisitPayload } from "@shared/models/payload/appointment.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";

@Injectable()
export class AppointmentHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAppointments(organizationId: string, filters: ICustomFilters): Observable<IBase<IPageableData<IAppointment>>> {
		return this.baseHttpService.get<IBase<IPageableData<IAppointment>>>(
			`organizations/${organizationId}/appointments`,
			setFilter(filters)
		);
	}

	getVisits(organizationId: string, filters: ICustomFilters): Observable<IBase<IPageableData<IVisit>>> {
		return this.baseHttpService.get<IBase<IPageableData<IVisit>>>(
			`organizations/${organizationId}/visits`,
			setFilter(filters)
		);
	}

	getAppointmentPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`organizations/${organizationId}/appointments-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	getVisitPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`organizations/${organizationId}/visits-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	createAppointment(patientId: string, payload: { items: AppointmentPayload[] }): Observable<IAppointment> {
		return this.baseHttpService
			.post<IBase<IAppointment>>(`patients/${patientId}/appointments`, payload)
			.pipe(map(response => response.data));
	}

	createVisit(patientId: string, payload: { items: VisitPayload[] }): Observable<IVisit> {
		return this.baseHttpService
			.post<IBase<IVisit>>(`patients/${patientId}/visits`, payload)
			.pipe(map(response => response.data));
	}

	generateVisitAgainstAppointment(appointmentId: string, payload: VisitPayload): Observable<IAppointmentVisit> {
		return this.baseHttpService
			.post<IBase<IAppointmentVisit>>(`appointments/${appointmentId}/visit/generate`, payload)
			.pipe(map(response => response.data));
	}

	getPatientAppointment(patientId: string, filters: ICustomFilters = {}): Observable<IData<IAppointment>> {
		return this.baseHttpService
			.get<IBase<IData<IAppointment>>>(`patients/${patientId}/appointments`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPatientVisit(patientId: string, filters: ICustomFilters = {}): Observable<IData<IVisit>> {
		return this.baseHttpService
			.get<IBase<IData<IVisit>>>(`patients/${patientId}/visits`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	cancelPatientVisits(payload: VisitCancelPayload): Observable<{ status: boolean }> {
		return this.baseHttpService
			.post<IBase<{ status: boolean }>>(`visits/cancel`, payload)
			.pipe(map(response => response.data));
	}

	getVisitById(visitId: string, filters: ICustomFilters = {}): Observable<IVisit> {
		return this.baseHttpService
			.get<IBase<IVisit>>(`visits/${visitId}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

}

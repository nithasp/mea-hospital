import { Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";
import { IPatientAppointment } from "@shared/models/interfaces/http/IPatientAppointment";


@Injectable()
export class PatientAppointmentHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

  createPatientAppointment(payload: Array<PatientAppointmentPayload>): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`appointment`, payload);
	}

	updatePatientAppointment(payload: PatientAppointmentPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`appointment/${payload.id}`, payload);
	}

	getPatientAppointments(filters: any): Observable<IDataV2<IPatientAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientAppointment>>>(`appointment/get`, filters)
			.pipe(map(response => response.data));
	}

	cancelPatientAppointment(appoinmentId: number, payload: { note: string }): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`appointment/${appoinmentId}/cancel`, payload);
	}

	printPatientAppointmentReport(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`appointment/appointment-card-print`, setFilter(filters));
	}
}

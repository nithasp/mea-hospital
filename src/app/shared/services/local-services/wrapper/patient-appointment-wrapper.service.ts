import { filter, Observable, of } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { PatientAppointmentHttpService } from "../http/patient-appointment-http.service";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";

@Injectable()
export class PatientAppointmentWrapperService {

	constructor(
		private patientAppointmentHttpService: PatientAppointmentHttpService,
	) {}


  createPatientAppointment(payload: Array<PatientAppointmentPayload>) {
		return this.patientAppointmentHttpService.createPatientAppointment(payload);
	}

	updatePatientAppointment(payload: PatientAppointmentPayload) {
		return this.patientAppointmentHttpService.updatePatientAppointment(payload);
	}

	getPatientAppointments(filters: any): Observable<IDataV2<PatientAppointmentViewModel>> {
		return this.patientAppointmentHttpService.getPatientAppointments(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientAppointmentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	cancelPatientAppointment(appoinmentId: number, payload: { note: string }) {
		return this.patientAppointmentHttpService.cancelPatientAppointment(appoinmentId, payload);
	}

	printPatientAppointmentReport(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientAppointmentHttpService.printPatientAppointmentReport(filters);
	}
}

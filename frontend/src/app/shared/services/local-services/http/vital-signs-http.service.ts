import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { IIPDDoctorPatientList } from "@shared/models/interfaces/http/IIPDDoctorPatientList";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { PatientAdmit } from "@shared/models/interfaces/http/IIPD";
import { IVitalSign } from "@shared/models/interfaces/http/IVitalSign";

@Injectable()
export class VitalSignsHttpService {
  constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) { }

  getVitalSigns(payload:any): Observable<IVitalSign> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IVitalSign>>(`vital-sign/ipd/getall`, payload)
			.pipe(map(response => response.data));
	}

	admitPatient(payload: PatientAdmit): Observable<PatientAdmit> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientAdmit>>(`admission/status`, payload)
			.pipe(map(response => response.data));
	}


  getAdmissionById(admissionId: number): Observable<IIPDDoctorPatientList> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IIPDDoctorPatientList>>(`admission/${admissionId}`)
			.pipe(map(response => response.data));
	}

	saveAllVitalSigns(admissionId: number,payload:any){
		return this.baseGatewayHttpService
			.patch<IBaseV2<IDataV2<any>>>(`vital-sign/ipd/${admissionId}`, payload)
			.pipe(map(response => response.data));
	}

  deleteVitalSignIpd(vitalSignId:number): Observable<string>{
    return this.baseGatewayHttpService.delete(`vital-sign/ipd/${vitalSignId}`)
  }

  deleteEvent(eventId:number): Observable<string>{
    return this.baseGatewayHttpService.delete(`vital-sign/ipd/event/${eventId}`)
  }

}

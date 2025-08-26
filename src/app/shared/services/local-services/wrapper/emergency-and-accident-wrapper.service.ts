import { Observable, Subject } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";

import { EmergencyAndAccidentHttpService } from "../http/emergency-and-accident-http.service";
import { EmergencyAndAccidentViewModel } from "@shared/models/view/emergency-and-accident.view";
import { IEmergencyAccidentFilter } from "@shared/models/interfaces/filters/IEmergencyAccidentFilter";
import { EmergencyAndAccidentPayload } from "@shared/models/payload/emergency-and-accident.payload";

@Injectable()
export class EmergencyAndAccidentWrapperService {
	constructor(
		private emergencyAndAccidentHttpService: EmergencyAndAccidentHttpService,
	) {}

	getEmergencyAndAccidentList(filters: IEmergencyAccidentFilter): Observable<IDataV2<EmergencyAndAccidentViewModel>> {
		return this.emergencyAndAccidentHttpService.getEmergencyAndAccidentList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => EmergencyAndAccidentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getEmergencyAndAccidentById(emergencyId: number): Observable<EmergencyAndAccidentViewModel> {
		return this.emergencyAndAccidentHttpService
			.getEmergencyAndAccidentById(emergencyId)
			.pipe(map(response => EmergencyAndAccidentViewModel.mapFromHttpModel(response)));
	}

	addUpdateEmergencyAccident(payload: EmergencyAndAccidentPayload): Observable<string> {
		return this.emergencyAndAccidentHttpService.addUpdateEmergencyAccident(payload);
	}

	printEmergencySummary(filters: { id: number; lang: string; blank: boolean; }): Observable<IBaseV2<{ pdf: string }>> {
		return this.emergencyAndAccidentHttpService.printEmergencySummary(filters);
	}
}

import { Injectable } from "@angular/core";
import { ExaminationNoteHttpService } from "../http/examination-note-http.service";
import { IVitalSignComparisionFilter } from "@shared/models/interfaces/filters/IVitalSignFilters";
import { map, Observable } from "rxjs";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { VitalsViewModel } from "@shared/models/view/examination-note.view";


@Injectable()
export class ExaminationNoteWrapperService {

	constructor(
		private examinationNoteHttpService: ExaminationNoteHttpService,
	) {}

	getOpdVitalSignByDate(visitId: string, filters: IVitalSignComparisionFilter): Observable<IBaseV2<VitalsViewModel[]>> {
		return this.examinationNoteHttpService.getOpdVitalSignByDate(visitId, filters).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = response.data.map(item => VitalsViewModel.partialMapFromHttpModel(item));
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

}

import { Injectable } from "@angular/core";
import { ChronicDiseaseMasterPayload } from "@shared/models/payload/chronic-disease-master.payload";
import { ChronicDiseaseMasterViewModel } from "@shared/models/view/chronic-disease-master.view";
import { ChronicDiseaseService } from "../http/chronic-disease-http.service";
import { BehaviorSubject, Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IChronicDiseaseMaster } from "@shared/models/interfaces/http/IChronicDiseaseMaster";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

@Injectable({
	providedIn: "root"
})
export class ChronicDiseaseWrapperService {
	public dataStateHelper = new BehaviorSubject<{
		valueUpdated: boolean;
		selectedChronicDisease: IChronicDiseaseMaster | null;
		actionTypeResponse: IChronicDiseaseMaster | null;
	}>({} as any);

	constructor(private chronicDiseaseService: ChronicDiseaseService, private autocompleteService: AutocompleteService) {}

	getChronicDiseaseList(filters: any): Observable<IDataV2<ChronicDiseaseMasterViewModel>> {
		return this.chronicDiseaseService.getChronicDiseaseList(filters).pipe(
			map(response => {
				if (response.content) {
					let formattedContent = response.content.map(item => ChronicDiseaseMasterViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	updateChronicDisease(
		chronicDiseaseId: number,
		payload: ChronicDiseaseMasterPayload
	): Observable<ChronicDiseaseMasterViewModel> {
		return this.chronicDiseaseService
			.updateChronicDisease(chronicDiseaseId, payload)
			.pipe(map(response => ChronicDiseaseMasterViewModel.mapFromHttpModel(response)));
	}

	getAutoCompleteChronic(filters: any): Observable<AutoCompleteOption<ChronicDiseaseMasterViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ChronicDiseaseMasterViewModel>(
			this.chronicDiseaseService.getChronicDiseaseList(filters),
			item => AutoCompleteOption.mapData<ChronicDiseaseMasterViewModel>(item, ["id"], ["english_name"])
		);
	}

	addChronicDisease(payload: ChronicDiseaseMasterPayload): Observable<ChronicDiseaseMasterViewModel> {
		return this.chronicDiseaseService.addChronicDisease(payload).pipe(map(response => response));
	}
}

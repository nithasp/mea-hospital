import { Observable, Subject } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupBedPayload } from "@shared/models/payload/ward-setup-bed.payload";
import { IWardSetupInPatientRoomPayload } from "@shared/models/payload/ward-setup-in-patient-room.payload";
import { WardSetupWardPayload } from "@shared/models/payload/ward-setup-ward.payload";
import { WardSetupBedViewModel } from "@shared/models/view/ward-setup-bed.view";
import {
	IWardSetupInPatientRoomViewModel,
	WardSetupInPatientRoomViewModel
} from "@shared/models/view/ward-setup-in-patient-room.view";
import { WardSetupWardViewModel } from "@shared/models/view/ward-setup-ward-view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { WardSetupHttpService } from "../http/ward-setup-item-http.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IWardSetupInPatient } from "@shared/models/interfaces/http/IWardSetupInPatient";
import { IBedFilters } from "@shared/models/interfaces/filters/IBedFilters";
import { IWardSetupBed } from "@shared/models/interfaces/http/IWardSetupBed";

@Injectable()
export class WardSetupWrapperService {
	bedListFilterSubject$ = new Subject<IBedFilters>();
	selectedWardSubject$ = new Subject<{id: number, name: string}>();

	constructor(private wardSetupHttpService: WardSetupHttpService, private autocompleteService: AutocompleteService) {}

	// Ward Setup - Ward

	getAllWardsList(filters: IWardFilters): Observable<IDataV2<WardSetupWardViewModel>> {
		return this.wardSetupHttpService.getWardsList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => WardSetupWardViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getWardsItemById(wardId: number): Observable<WardSetupWardViewModel> {
		return this.wardSetupHttpService
			.getWardById(wardId)
			.pipe(map(response => WardSetupWardViewModel.mapFromHttpModel(response)));
	}

	updateWardsItemById(wardID: number, payload: WardSetupWardPayload): Observable<WardSetupWardViewModel> {
		return this.wardSetupHttpService
			.updateWardById(wardID, payload)
			.pipe(map(response => WardSetupWardViewModel.mapFromHttpModel(response)));
	}

	postWardsItem(payload: WardSetupWardPayload): Observable<WardSetupWardViewModel> {
		return this.wardSetupHttpService
			.addWards(payload)
			.pipe(map(response => WardSetupWardViewModel.mapFromHttpModel(response)));
	}

	//--//

	// Ward Setup - Bed

	getAllBedForAutoComplete(filters: IWardFilters): Observable<AutoCompleteOption<IWardSetupBed>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IWardSetupBed>(
			this.wardSetupHttpService.getBedsList(filters),
			item => AutoCompleteOption.mapData<IWardSetupBed>(item, ["id"], ["bed_no"])
		);
	}

	getAllBedsList(filters: IWardFilters): Observable<IDataV2<WardSetupBedViewModel>> {
		return this.wardSetupHttpService.getBedsList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => WardSetupBedViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getBedsItemById(bedID: number): Observable<WardSetupBedViewModel> {
		return this.wardSetupHttpService
			.getBedById(bedID)
			.pipe(map(response => WardSetupBedViewModel.mapFromHttpModel(response)));
	}

	updateBedsItemById(govInfoID: number, payload: WardSetupBedPayload): Observable<WardSetupBedViewModel> {
		return this.wardSetupHttpService
			.updateBedById(govInfoID, payload)
			.pipe(map(response => WardSetupBedViewModel.mapFromHttpModel(response)));
	}

	postBedsItem(payload: WardSetupBedPayload): Observable<WardSetupBedViewModel> {
		return this.wardSetupHttpService
			.addBed(payload)
			.pipe(map(response => WardSetupBedViewModel.mapFromHttpModel(response)));
	}

	//--//

	// Ward Setup - InPatientRoom

  getInPatientRoomList(filters: IWardFilters): Observable<IDataV2<IWardSetupInPatientRoomViewModel>> {
    return this.wardSetupHttpService.getInPatientRoomList(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map(item => WardSetupInPatientRoomViewModel.mapFromHttpModel(item));
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    );
  }

  getInPatientRoomForAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<IWardSetupInPatient>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IWardSetupInPatient>(
			this.wardSetupHttpService.getInPatientRoomList(filters),
			item => AutoCompleteOption.mapData<IWardSetupInPatient>(item, ["id"], ["room_number"], ["room_number"])
		);
	}

	getInPatientRoomById(inPatientId: number): Observable<IWardSetupInPatientRoomViewModel> {
		return this.wardSetupHttpService
			.getInPatientRoomById(inPatientId)
			.pipe(map(response => WardSetupInPatientRoomViewModel.mapFromHttpModel(response)));
	}

	addInPatientRoom(payload: IWardSetupInPatientRoomPayload): Observable<any> {
		return this.wardSetupHttpService
			.addInPatientRoom(payload)
			.pipe(map(response => WardSetupWardViewModel.mapFromHttpModel(response)));
	}

	updateInPatientRoom(id: number, payload: IWardSetupInPatientRoomPayload): Observable<any> {
		return this.wardSetupHttpService
			.updateInPatientRoom(id, payload)
			.pipe(map(response => WardSetupWardViewModel.mapFromHttpModel(response)));
	}

	getAllWardForAutoComplete(filters: IWardFilters): Observable<AutoCompleteOption<IWardSetupWard>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IWardSetupWard>(
			this.wardSetupHttpService.getWardsList(filters),
			item => AutoCompleteOption.mapData<IWardSetupWard>(item, ["id"], ["ward_name"])
		);
	}

	// Bed-Overview
	transferToBed(id: number, payload: any) : Observable<any>{
		return this.wardSetupHttpService.transferBed(id, payload).pipe(map(response => response));
	}

	releaseFromBed(admissionId: number, payload: any){
		return this.wardSetupHttpService.releaseBed(admissionId, payload).pipe(map(response => response));
	}

  bedHoldCheck(admissionId: number){
		return this.wardSetupHttpService.transferBedHoldCheck(admissionId).pipe(map(response => response));
	}
}

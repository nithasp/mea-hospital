import { EMPTY } from "rxjs";
import { map } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-institution-type-wrapper",
	standalone: true,
	imports: [CommonModule, SelectComponent, TranslocoModule, InputRadioComponent],
	templateUrl: "./institution-type-wrapper.component.html",
	styleUrls: ["./institution-type-wrapper.component.scss"]
})
export class InstitutionTypeWrapperComponent extends BaseComponent implements OnChanges {
	constructor(
		private masterDataService: MasterDataService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService
	) {
		super();
	}

	ngOnChanges(): void {
		this.getMsoTypes();
	}

	@Input() parentMsoTypeId: FormControl;
	@Input() parentMsoTypeLabel: FormControl;
	@Input() institutionId: FormControl;
	@Input() institutionIdLabel: FormControl;
	@Input() isEditMode: boolean = false;
	@Input() isInstitutionRequired: boolean = false;
	@Input() pageConfig: ICommonFilters = {
		page: 1,
		q: {
			pageSize: DEFAULT_PAGE_SIZE,
			filters: {},
			searches: {}
		}
	};
	@Input() institutionEditFlag: boolean = false;
	@Input() institutionResetFlag: boolean = false;
	@Input() disableHospitalSelect: boolean = false;

	@Output() institutionTypeChanged = new EventEmitter<void | string>();
	@Output() institutionChanged = new EventEmitter<void | string>();

	msoTypes: IMasterData[] = [];
	radioMSOType: IRadio[] = [];
	msoTypeEnum = MsoTypeEnum;

	/*	RADIO BUTTON */
	private getMsoTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.MSO_TYPES)
			.pipe(
				this.pickFirstOrUntil(),
				map(response => response.items.filter(item => item.label !== MsoTypeEnum.DEPARTMENT))
			)
			.subscribe({
				next: response => {
					this.msoTypes = response;
					this.radioMSOType = response.map(type => getRadioButtonInfoFromMasterData(type));
					if (!this.isEditMode) this.setDefaultMsoType();
				}
			});
	}

	setDefaultMsoType() {
		if (this.msoTypes.length) {
			this.parentMsoTypeId.patchValue(this.msoTypes[0].idInt, { emitEvent: false });
			this.parentMsoTypeLabel.patchValue(this.msoTypes[0].label, { emitEvent: false });
		}
	}

	parentMsoTypeChanged(selectedType: number) {
		const selectedMsoType = this.msoTypes.find(type => type.idInt === selectedType);
		if (selectedMsoType) {
			this.parentMsoTypeLabel.patchValue(selectedMsoType.label);
			this.institutionTypeChanged.emit(selectedMsoType.label);
		}
		this.institutionId.reset();
		this.resetInstitutionFlag();
	}

	/*	DROPDOWN */
	resetInstitutionFlag() {
		this.institutionResetFlag = !this.institutionResetFlag;
		this.institutionChanged.emit();
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig = { ...pageConfig, q: this.pageConfig.q };
		const hospitalID = this.institutionId.value;
		pageConfig.q.selectedIdOnTop = hospitalID ? [hospitalID] : [];
		if (!this.parentMsoTypeId.value) {
			return EMPTY;
		}
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	clinicDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig = { ...pageConfig, q: this.pageConfig.q };
		const clinicId = this.institutionId.value;
		pageConfig.q.selectedIdOnTop = clinicId ? [clinicId] : [];
		if (!this.parentMsoTypeId.value) {
			return EMPTY;
		}
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};

	onInstitutionChanged(institution: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (institution) {
			this.institutionChanged.emit((institution as AutoCompleteOption<any>).value as string);
		} else {
			this.institutionChanged.emit();
		}
	}
}

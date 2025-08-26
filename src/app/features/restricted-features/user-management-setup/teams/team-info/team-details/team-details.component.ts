import { map } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { TeamForm, TeamFormModel } from "@shared/models/forms/team.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { TeamViewModel } from "@shared/models/view/team.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-team-details",
	templateUrl: "./team-details.component.html",
	styleUrls: ["./team-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class TeamDetailsComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() teamDetails: TeamViewModel | null = null;
	@Input() isEditMode = false;

	teamForm: FormGroup<TeamForm>;

	isSubmitting = false;

	msoTypes: IMasterData[] = [];
	radioMSOType: IRadio[] = [];

	msoTypeEnum = MsoTypeEnum;

	isTeamDetailsLoading = false;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private teamWrapperService: TeamWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private roleWrapperService: RoleWrapperService,
		private formBuilder: FormBuilder
	) {
		super();
	}

	hospitalsDropdown = (pageConfig: ICommonFilters) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	rolesAutocompleteList = (pageConfig: ICommonFilters) => {
		return this.roleWrapperService.getRolesAutoCompleteList(pageConfig);
	};

	clinicDropdown = (pageConfig: ICommonFilters) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};

	ngOnInit() {
		this.initializeForm();
		this.getMsoTypes();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["teamDetails"] && !!changes["teamDetails"].currentValue) {
			this.initializeForm();
			this.patchValuesInFrom();
		}
	}

	msoTypeChanged(selectedType: number) {
		const selectedMsoType = this.msoTypes.find(type => type.idInt === selectedType);
		if (selectedMsoType) {
			this.teamForm.controls.msoTypeValue.patchValue(selectedMsoType.label);
		}
		this.teamForm.controls.entityId.reset();
	}

	setEntityName(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (!Array.isArray(data) && data) {
			this.teamForm.controls.entityName.patchValue(data.value as string);
		}
	}

	private initializeForm() {
		if (this.teamForm) {
			return;
		}
		this.teamForm = this.formBuilder.group<TeamForm>(new TeamForm());
	}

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
					this.setDefaultMsoType();
				}
			});
	}

	private setDefaultMsoType() {
		if (!this.teamDetails && this.msoTypes.length > 0) {
			this.teamForm.patchValue(
				{
					msoTypeId: this.msoTypes[0].idInt,
					msoTypeValue: this.msoTypes[0].label
				},
				{ emitEvent: false }
			);
		}
	}

	private patchValuesInFrom() {
		if (this.teamDetails) {
			this.teamForm.patchValue(TeamFormModel.mapFromViewModel(this.teamDetails as TeamViewModel));
		}
	}

	public get isCompanySelected(): boolean {
		return this.teamForm?.value?.msoTypeValue === MsoTypeEnum.COMPANY;
	}
}

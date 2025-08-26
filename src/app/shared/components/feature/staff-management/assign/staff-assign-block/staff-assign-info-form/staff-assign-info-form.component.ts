import { setValuetoObject } from '@shared/functions';
import { EMPTY } from "rxjs";
import { map } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { StaffAssignForm, StaffAssignFormModel } from "@shared/models/forms/staff.form";
import { ICommonFilters, IFilter } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { StaffAssignViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-staff-assign-info-form",
	templateUrl: "./staff-assign-info-form.component.html",
	styleUrls: ["./staff-assign-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAssignInfoFormComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() isPopupView = false;
	@Input() showAddMoreOption = false;
	@Input() staffAssignData: StaffAssignViewModel;
	@Input() isEditMode: boolean = false;

	//for dropdown call
	@Input() medicalPartyTypeId: number;
	@Input() staffTypeId: number;
	@Input() companyID: string;
	@Input() isMedicalParty: boolean;
	@Input() savedStaffAssign: StaffAssignViewModel[];

	todayDate = getCurrentDateTime();
	locallyAddedStaffAssign: Array<StaffAssignFormModel> = [];

	staffAssignFormGroup: FormGroup<StaffAssignForm>;

	editIndex: number;

	msoTypes: IMasterData[] = [];
	radioMSOType: IRadio[] = [];
	employmentMsoTypes: IMasterData[] = [];
	employmentRadioMSOType: IRadio[] = [];
	excludedSelectedInstitution: string[] = [];

	msoTypeEnum = MsoTypeEnum;
	isDepartmentLoading: boolean = false;

	departmentEntity: DepartmentEntityEnum;

	//flags
	institutionResetFlag: boolean = false;
	institutionEditFlag: boolean = false;
	affiliationResetFlag: boolean = false;
	departmentResetFlag: boolean = false;
	departmentEditFlag: boolean = false;
	positionResetFlag: boolean = false;
	specializationResetFlag: boolean = false;
	levelResetFlag: boolean = false;

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};
  isCompanySelected: boolean = false;
	currentCompanyDetail: any;

	constructor(
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private changeDetectorRef: ChangeDetectorRef,
		private staffWrapperService: StaffWrapperService,
		private masterDataService: MasterDataService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private formService: FormService
	) {
		super();
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
		setValuetoObject(pageConfig, "q.searches", {title: search});
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};
	clinicDropdown = (pageConfig: ICommonFilters, search: string) => {
		setValuetoObject(pageConfig, "q.searches", {title: search});
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};
	affiliationDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = this.setDefaultFilter();
		return this.staffWrapperService.getAffiliation(this.companyID, pageConfig);
	};
	positionDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = this.setDefaultFilter();
		return this.staffWrapperService.getPosition(this.companyID, pageConfig);
	};
	levelsDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = this.setDefaultFilter();
		return this.staffWrapperService.getLevels(this.companyID, pageConfig);
	};
	specializationDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = this.setDefaultFilter();
		return this.staffWrapperService.getSpecialization(this.companyID, pageConfig);
	};

	ngOnInit() {
		this.initializeForm();
		this.getMsoTypes();
    this.getCompanyDetail();
		this.getEmploymentMsoTypes();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	setDefaultFilter(): Partial<IFilter> {
		if (this.isMedicalParty) {
			return {
				medicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		} else {
			return {
				nonMedicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		}
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["medicalPartyTypeId"] && !changes["medicalPartyTypeId"].firstChange) {
			this.affiliationResetFlag = !this.affiliationResetFlag;
			this.positionResetFlag = !this.positionResetFlag;
			this.specializationResetFlag = !this.specializationResetFlag;
			this.levelResetFlag = !this.levelResetFlag;
		}
	}

  getCompanyDetail(){
    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length) this.currentCompanyDetail = company[0];
      }});
  }

	addNewForm(isEditMode?: boolean) {
		this.staffAssignFormGroup.markAllAsTouched();
		if (this.staffAssignFormGroup.invalid) {
			return;
		}
		this.setDefaultData();
		if (isEditMode) {
			this.locallyAddedStaffAssign.splice(this.editIndex, 1, this.staffAssignFormGroup.value as StaffAssignFormModel);
		} else {
			this.locallyAddedStaffAssign.push(this.staffAssignFormGroup.value as StaffAssignFormModel);
		}
		this.resetForm();
	}

	resetForm() {
		this.handleExcludedInstitution(this.staffAssignFormGroup.controls.institution.value as string, false);
		this.editIndex = -1;
		this.staffAssignFormGroup.reset();
		this.resetInstitutionFlag();
		this.setDefaultMsoType();
		this.setDefaultEmploymentMsoType();
	}

	employmentMsoTypeChanged(selectedType: string) {
		const selectedMsoType = this.employmentMsoTypes.find(type => type.idInt === +selectedType);
		if (selectedMsoType) {
			this.staffAssignFormGroup.controls.employmentMsoTypeValue.patchValue(selectedMsoType.label);
		}
	}

	initializeForm() {
		this.staffAssignFormGroup = this.fb.group<StaffAssignForm>(new StaffAssignForm());
		if (!this.showAddMoreOption && this.staffAssignData) {
			this.staffAssignFormGroup.patchValue(StaffAssignFormModel.mapFromViewModel(this.staffAssignData));
		}
		if (this.savedStaffAssign?.length) {
			this.savedStaffAssign.map(item => this.excludedSelectedInstitution.push(item.institutionId));
		}
		this.setDefaultData();
	}

	editClickHandler(data: { index: number | null; assign: StaffAssignViewModel | StaffAssignFormModel | null }) {
		this.handleExcludedInstitution((data.assign as StaffAssignFormModel).institution, true);
		if (this.locallyAddedStaffAssign.length > 1) {
			this.locallyAddedStaffAssign.forEach(value => {
				if (value.institution !== (data.assign as StaffAssignFormModel).institution) {
					this.handleExcludedInstitution(value.institution, false);
				}
			});
		}
		this.editIndex = data.index as number;
		this.staffAssignFormGroup.patchValue({
			institution: (data.assign as StaffAssignFormModel).institution,
			institutionValue: (data.assign as StaffAssignFormModel).institutionValue
		});
		this.editInstitutionFlag();
		this.staffAssignFormGroup.patchValue(data.assign as StaffAssignFormModel);
	}

	deleteClickHandler(index: number) {
		this.locallyAddedStaffAssign.splice(index, 1);
	}

	parentMsoTypeChanged(selectedType: number) {
		const selectedMsoType = this.msoTypes.find(type => type.idInt === selectedType);
		if (selectedMsoType) {
      this.isCompanySelected = (selectedMsoType.label === this.msoTypeEnum.COMPANY);
			this.staffAssignFormGroup.controls.parentMsoTypeValue.patchValue(selectedMsoType.label);
		}

		this.staffAssignFormGroup.controls.institution.reset();

    if(!this.isCompanySelected){
      this.staffAssignFormGroup.controls.affiliationText.setValue("");
      this.staffAssignFormGroup.controls.positionText.setValue("");
      this.staffAssignFormGroup.controls.levelText.setValue("");
    } else {
			this.staffAssignFormGroup.controls.institution.setValue(this.currentCompanyDetail?.idUlid);
		}

		this.resetInstitutionFlag();
	}

	loadDepartmentDetails = (pageConfig: ICommonFilters, search: string) => {
		if (this.staffAssignFormGroup.controls.institution.value) {
			if (pageConfig?.q?.filters) {
				pageConfig.q.filters.parentMsoIdUlid = this.staffAssignFormGroup.controls.institution?.value as string;
			}

			let selectedOnTop: string[] = [];

			if(!Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop) {
				selectedOnTop = [...(pageConfig.q.selectedIdOnTop as any).split(",")];
				pageConfig.q.selectedIdOnTop = selectedOnTop;
			}

			return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
		} else {
			return EMPTY;
		}
	};

	setInstitution(institution: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.institutionValue.patchValue(
			(institution as AutoCompleteOption<any>)?.value as string
		);
		this.resetDepartmentFlag();
	}

	setAffiliation(affiliation: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.affiliationChip.patchValue(affiliation as Array<AutoCompleteOption<any>>);
	}

	setDepartment(department: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.departmentsChip.patchValue(department as Array<AutoCompleteOption<any>>);
	}

	setPosition(position: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.positionChip.patchValue(position as Array<AutoCompleteOption<any>>);
	}

	setSpecialization(specialization: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.specializationsChip.patchValue(specialization as Array<AutoCompleteOption<any>>);
	}

	setLevel(level: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.levelChip.patchValue(level as Array<AutoCompleteOption<any>>);
	}

	setDefaultData() {
		if (this.isMedicalParty) {
			this.staffAssignFormGroup.controls.medicalPartyType.patchValue(this.staffTypeId);
		} else {
			this.staffAssignFormGroup.controls.nonMedicalPartyType.patchValue(this.staffTypeId);
		}
		this.staffAssignFormGroup.controls.orgStaffType.patchValue(this.medicalPartyTypeId);
		this.formService.setInitialFormValue(this.staffAssignFormGroup.value);
	}

	removedDepartmentChip(departmentChips: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.staffAssignFormGroup.controls.departmentsChip.patchValue(departmentChips as Array<AutoCompleteOption<any>>);
	}

	private handleExcludedInstitution(institutionId: string, isEdit: boolean) {
		if (isEdit) {
			this.excludedSelectedInstitution = this.excludedSelectedInstitution.filter(value => value !== institutionId);
		} else {
			this.excludedSelectedInstitution = this.excludedSelectedInstitution.concat([institutionId]);
		}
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
					if (!(!this.showAddMoreOption && this.staffAssignData)) {
						this.setDefaultMsoType();
					}
				}
			});
	}

	private setDefaultMsoType() {
		if (this.msoTypes.length) {
			this.staffAssignFormGroup.patchValue(
				{
					parentMsoTypeId: this.msoTypes[0].idInt,
					parentMsoTypeValue: this.msoTypes[0].label
				},
				{ emitEvent: false }
			);
		}
	}

	private setDefaultEmploymentMsoType() {
		if (this.employmentMsoTypes.length) {
			this.staffAssignFormGroup.patchValue(
				{
					employmentMsoTypeId: this.employmentMsoTypes[0].idInt,
					employmentMsoTypeValue: this.employmentMsoTypes[0].label
				},
				{ emitEvent: false }
			);
		}
	}

	private resetInstitutionFlag() {
		this.institutionResetFlag = !this.institutionResetFlag;
		this.resetDepartmentFlag();
	}

	private editInstitutionFlag() {
		this.institutionEditFlag = !this.institutionEditFlag;
		this.editDepartmentFlag();
	}

	private resetDepartmentFlag() {
		this.departmentResetFlag = !this.departmentResetFlag;
	}

	private editDepartmentFlag() {
		this.departmentEditFlag = !this.departmentEditFlag;
	}

	private getEmploymentMsoTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.EMPLOYMENT_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.employmentMsoTypes = [...response.items].reverse(); // creating new array using spread operator as reverse method mutate original array.
					this.employmentRadioMSOType = this.employmentMsoTypes.map(type => getRadioButtonInfoFromMasterData(type));
					if (!(!this.showAddMoreOption && this.staffAssignData)) {
						this.setDefaultEmploymentMsoType();
					}
				}
			});
	}

	staffAssignFormValue: validatorFnType<FormGroup<StaffAssignForm>> = () => ({
		group: this.staffAssignFormGroup,
		fields: [
			"workStartDate",
			"employmentMsoTypeId",
			"level",
			"specializations",
			"position",
			"departments",
			"affiliation",
			"institution",
			"parentMsoTypeId"
		]
	});
}

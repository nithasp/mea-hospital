import { EMPTY, Observable } from "rxjs";
import { finalize, map } from "rxjs/operators";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { DepartmentForm, DepartmentFormModel, SpecialityFormModel } from "@shared/models/forms/department.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { DepartmentPayload } from "@shared/models/payload/department.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { DepartmentViewModel, SpecialityViewModel } from "@shared/models/view/department.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DepartmentTypeEnum } from "@shared/enums/department-types.enum";
import { ServiceAreaEnum } from "@shared/enums/service-area.enum";

@Component({
	selector: "app-department-form-modal",
	templateUrl: "./department-form-modal.component.html",
	styleUrls: ["./department-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentFormModalComponent extends BaseComponent implements OnInit {
	departmentFormGroup: FormGroup<DepartmentForm>;

	isLoading = true;
	isSubmitting = false;
	companyDetails: CompanyViewModel | null = null;
	currentCompanyDetail: any;
	activeLanguage = TranslationLanguageEnum.ENGLISH;

	msoTypes: IMasterData[] = [];
	radioMSOType: IRadio[] = [];
	departmentTypeOptions: Array<AutoCompleteOption<any>> = [];
	serviceAreaOptions: Array<AutoCompleteOption<any>> = [];

	departmentEntityEnum = DepartmentEntityEnum;
	translationLanguageEnum = TranslationLanguageEnum;
	msoTypeEnum = MsoTypeEnum;

	specialityListOptions: Array<AutoCompleteOption<SpecialityViewModel>> = [];
	selectedSpecialities: Array<SpecialityFormModel> = [];
	resetFlag: boolean = true;

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};

	masterDataEnum = MasterDataEnum;
	departmentTypeEnum = DepartmentTypeEnum;
	serviceAreaEnum = ServiceAreaEnum;
  selectedServiceAreaList: any = [];
  isCompanySelected: boolean = false;

	constructor(
		private fb: FormBuilder,
		private departmentWrapperService: DepartmentWrapperService,
		private autocompleteService: AutocompleteService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<DepartmentFormModalComponent>,
		private companyWrapperService: CompanyWrapperService,
		private masterDataService: MasterDataService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			departmentEntity: DepartmentEntityEnum;
			selectedDepartment?: DepartmentViewModel;
		}
	) {
		super();
	}

	get isHospitalDepartment() {
		return this.data.departmentEntity === DepartmentEntityEnum.HOSPITAL;
	}

	get isClinicDepartment() {
		return this.data.departmentEntity === DepartmentEntityEnum.CLINIC;
	}

	// get isAllDepartment() {
	// 	return this.data.departmentEntity === DepartmentEntityEnum.ALL;
	// }

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
    if(this.data.isEditMode) {
      pageConfig.q.selectedIdOnTop = [this.data.selectedDepartment?.entityId];
    }
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	clinicDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			status: true
		};
		if (!Array.isArray(pageConfig.q.selectedIdOnTop)) {
			if (pageConfig.q.selectedIdOnTop) {
				pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
			} else {
				pageConfig.q.selectedIdOnTop = [];
			}
		}
	
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};

	ngOnInit() {
		this.initializeForm();
		this.getMsoTypes();
		this.getMsoDepartmentTypes();
		this.getMsoServiceArea();
		this.loadDetails();
		this.setActiveLanguage();
		this.setCompanyDetails();
    this.getCompanyDetail();
    if(this.data.isEditMode){
      this.getSpecialitiesForDropdown()
    }
	}

	initializeForm() {
		this.departmentFormGroup = this.fb.group<DepartmentForm>(new DepartmentForm());
		if (this.data.selectedDepartment) {
			this.departmentFormGroup.patchValue(DepartmentFormModel.mapFromViewModel(this.data.selectedDepartment));
			this.selectedSpecialities = this.data.selectedDepartment.speciality.map(speciality =>
				SpecialityFormModel.mapFromViewModel(speciality)
			);
		}
		if (this.data.isEditMode) {
			// if (this.isAllDepartment) {
			// 	this.departmentFormGroup.controls.parentMsoTypeId.disable();
			// }
			this.formService.setInitialFormValue(this.departmentFormGroup.value);
		}
	}


	loadDetails() {
		this.isLoading = true;
		let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
		// if (this.isAllDepartment && this.data.selectedDepartment?.parentMsoTypeValue === MsoTypeEnum.HOSPITAL) {
		// 	obs$ = this.hospitalWrapperService.getHospital(this.data.selectedDepartment.entityId as string);
		// } else if (this.isAllDepartment && this.data.selectedDepartment?.parentMsoTypeValue === MsoTypeEnum.CLINIC) {
		// 	obs$ = this.clinicWrapperService.getClinic(this.data.selectedDepartment.entityId as string);
		// } else
		//
		if (this.isHospitalDepartment) {
			obs$ = this.hospitalWrapperService.getHospital(this.data.id as string);
		} else if (this.isClinicDepartment) {
			obs$ = this.clinicWrapperService.getClinic(this.data.id as string);
		} else {
			this.isLoading = false;
		}
		obs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.departmentFormGroup.patchValue({
					entityId: response.idUlid,
					entityName: response.title
				});
				this.setSpecialityOptions(response.specialities);
				this.isLoading = false;
			}
		});
	}

  getCompanyDetail(){
    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length){
           this.currentCompanyDetail = company[0];
           if(this.data.isEditMode){
            const selectedMsoType = this.msoTypes.find(type => type.idInt === this.departmentFormGroup.controls.parentMsoTypeId.value);
            if(selectedMsoType && selectedMsoType.label === this.msoTypeEnum.COMPANY) {           
              this.departmentFormGroup.controls.entityId.setValue(this.currentCompanyDetail?.idUlid);
              this.departmentFormGroup.updateValueAndValidity          
            }
          }
        }
      }});
  }

	parentMsoTypeChanged(selectedType: number) {
		const selectedMsoType = this.msoTypes.find(type => type.idInt === selectedType);
		if (selectedMsoType) {
      this.isCompanySelected = (selectedMsoType.label === this.msoTypeEnum.COMPANY);
			this.departmentFormGroup.controls.parentMsoTypeValue.patchValue(selectedMsoType.label);
			this.specialityListOptions = [];
			this.selectedSpecialities = [];
			this.resetFlag = !this.resetFlag;
			this.departmentFormGroup.controls.speciality.patchValue([]);
		}
    // this.departmentFormGroup.controls.entityId.reset();

    if(!this.isCompanySelected){
      this.departmentFormGroup.controls.departmentTypeId.patchValue(null);
      this.departmentFormGroup.controls.serviceArea.patchValue([]);
      this.departmentFormGroup.controls.entityId.patchValue(null);
      this.selectedServiceAreaList = [];

      this.departmentFormGroup.controls.speciality.setValidators([Validators.required]);
      this.departmentFormGroup.updateValueAndValidity();
    } else{

      let selectedDepartmentType: any = this.departmentTypeOptions.find((types: any) => types.value === this.departmentTypeEnum.COMMON);
      let selectedServiceArea: any = this.serviceAreaOptions.find((serviceArea: any) => serviceArea.value === this.serviceAreaEnum.OTHER);

      if(selectedDepartmentType) this.departmentFormGroup.controls.departmentTypeId.patchValue(selectedDepartmentType.id);
      if(selectedServiceArea) this.departmentFormGroup.controls.serviceArea.patchValue([selectedServiceArea.id]);
      this.selectedServiceAreaList = [selectedServiceArea];

      this.departmentFormGroup.controls.speciality.setValidators([]);
      this.departmentFormGroup.controls.entityId.setValidators([]);
      this.departmentFormGroup.controls.entityId.setValue(this.currentCompanyDetail?.idUlid)
      this.departmentFormGroup.updateValueAndValidity();
    }
	}

	addUpdateDepartment() {
		this.departmentFormGroup.markAllAsTouched();
		if (
			this.departmentFormGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.departmentFormGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = DepartmentPayload.mapFromFormModel(this.departmentFormGroup.getRawValue() as DepartmentFormModel);
    payload.costCenter = payload?.costCenter as string;
		this.departmentWrapperService
			.addDepartment(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.data.isEditMode
						? this.translocoService.translate("Department updated successfully", {}, "shared")
						: this.translocoService.translate("Department added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
					if (!this.data.isEditMode) {
						this.departmentWrapperService.updateDepartmentCount$.next();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setSpecialityData(event: Array<AutoCompleteOption<SpecialityViewModel>> | AutoCompleteOption<SpecialityViewModel>) {
		if (Array.isArray(event)) {
			this.selectedSpecialities = event.map(item => SpecialityFormModel.mapFromViewModel(item.data));
		}
	}

	removeSpeciality(data: { index: number | null; speciality: SpecialityViewModel | SpecialityFormModel | null }) {
		const id = this.selectedSpecialities[data.index as number].idUlid;
		this.departmentFormGroup.controls.speciality.patchValue(
			this.departmentFormGroup.controls.speciality.value.filter(s => s !== id)
		);
		this.selectedSpecialities.splice(data.index as number, 1);
	}

	hospitalClinicSelectionChanged(selectionOption: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (Array.isArray(selectionOption)) {
			return;
		}
		this.getSpecialities(selectionOption.data as HospitalViewModel | ClinicViewModel);
		this.selectedSpecialities = [];
		this.resetFlag = !this.resetFlag;
    this.departmentFormGroup.controls.speciality.patchValue([]);

    if(!this.departmentTypeOptions.length){
      this.departmentFormGroup.controls.speciality.setValidators([]);
      this.departmentFormGroup.updateValueAndValidity();
    }
	}

  getSpecialitiesForDropdown(){
    let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
    if (this.isHospitalSelected()) {
			obs$ = this.hospitalWrapperService.getHospital(this.departmentFormGroup.controls.entityId.value as string);
		} else {
			obs$ = this.clinicWrapperService.getClinic(this.departmentFormGroup.controls.entityId.value as string);
		}
		obs$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.setSpecialityOptions(response?.specialities);
			}
		});
  }

	getSpecialities(selectionOption: HospitalViewModel | ClinicViewModel) {
		let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
		if (this.isHospitalSelected()) {
			obs$ = this.hospitalWrapperService.getHospital(selectionOption.idUlid as string);
		} else {
			obs$ = this.clinicWrapperService.getClinic(selectionOption.idUlid as string);
		}
		obs$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.setSpecialityOptions(response?.specialities);
			}
		});
	}

	private setDefaultMsoType() {
		if (this.data.isEditMode) {
			return;
		}
		let msoType: IMasterData | undefined;
		if (this.isHospitalDepartment) {
			msoType = this.msoTypes.find(type => type.label === MsoTypeEnum.HOSPITAL);
		} else {
			msoType = this.msoTypes.find(type => type.label === MsoTypeEnum.CLINIC);
		}
		if (msoType) {
			this.departmentFormGroup.patchValue(
				{
					parentMsoTypeId: msoType.idInt,
					parentMsoTypeValue: msoType.label
				},
				{ emitEvent: false }
			);
		}
	}

	private setActiveLanguage() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
	}

	private setCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => (this.companyDetails = company) });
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
          if(this.data.isEditMode){
            const selectedMsoType = response.find(type => type.idInt === this.departmentFormGroup.controls.parentMsoTypeId.value);
            if(selectedMsoType && selectedMsoType.label === this.msoTypeEnum.COMPANY) {           
              this.parentMsoTypeChanged(this.departmentFormGroup.controls.parentMsoTypeId.value as number); 
            }
          }
				}
			});
	}

	private getMsoDepartmentTypes() {
		this.masterDataService.getMasterTypes(MasterDataEnum.DEPARTMENT_TYPES).subscribe({
			next: response => {
				this.departmentTypeOptions = response.items.map(item =>
					// @ts-ignore
					AutoCompleteOption.mapData(item, ["idInt"], ["label"], ["thaiLabel"])
				);
			}
		});
	}

  private getMsoServiceArea(){
    this.masterDataService.getMasterTypes(MasterDataEnum.DEPARTMENT_SERVICE_AREA).subscribe({
        next: response => {
          this.serviceAreaOptions = response.items.map(item =>
            // @ts-ignore
            AutoCompleteOption.mapData(item, ["idInt"], ["label"], ["thaiLabel"])
          );
        }
      });
  }

	private setSpecialityOptions(data: SpecialityViewModel[]) {
		this.specialityListOptions = data.map(specialty => ({
			id: specialty.idUlid,
			value: specialty.title,
			data: specialty
		}));
	}

	private isHospitalSelected() {
		const selectedMsoType = this.msoTypes.find(
			msoType => msoType.idInt === this.departmentFormGroup.controls.parentMsoTypeId.value
		);
		return selectedMsoType?.label === MsoTypeEnum.HOSPITAL;
	}

}

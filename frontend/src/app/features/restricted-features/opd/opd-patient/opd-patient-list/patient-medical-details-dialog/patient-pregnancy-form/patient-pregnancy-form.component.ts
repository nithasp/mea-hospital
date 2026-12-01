import { Observable} from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientPregnancyForm, PatientPregnancyFormModel } from "@shared/models/forms/patient-pregnancy.form";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { PatientPregnancyPayload } from "@shared/models/payload/patient-pregnancy.payload";
import { PatientPregnancyViewModel } from "@shared/models/view/patient-pregnancy.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { MatDialog } from "@angular/material/dialog";
import { validatorFnType } from "@shared/models/computed-types/types";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { atLeastOneValidator } from "@shared/models/forms/patient-pregnancy.form";
import { formatDateTime, getUTCDateTime } from "@shared/functions";


@Component({
	selector: "app-patient-pregnancy-form",
	templateUrl: "./patient-pregnancy-form.component.html",
	styleUrls: ["./patient-pregnancy-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientPregnancyFormComponent extends BaseComponent implements OnInit {

	@Input() patientId: string;
	@Input() showAddMoreOption = true;
  @Input() isEditMode = false;
  @Input() editIndex: number = -1;
  @Input() formData : PatientPregnancyViewModel;
 	patientPregnancyForm: FormGroup<PatientPregnancyForm>;
	isLoading: boolean = false;
	ageUnitOption: Array<AutoCompleteOption<any>>;
	updatedByValue: IRecordedBy;
  locallyAddedPregnancy: PatientPregnancyFormModel[] = [];

	constructor(
		private formBuilder: FormBuilder,
		private utilityService: UtilityService,
		private autocompleteService: AutocompleteService,
    private translocoService: TranslocoService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
    private matDialog: MatDialog,
	) {
		super();
	}

	ngOnInit() {
		this.getMasterAgeUnit();
		this.initForm();
		this.getPregnancy();
	}

	getMasterAgeUnit() {
		this.autocompleteService
			.getMasterType(MasterDataEnum.AGE_UNIT)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.ageUnitOption = response;
				}
			});
	}

  setAgeUnitLabel(formValue: PatientPregnancyFormModel ){
    const selectedItemId = formValue.youngestChildAge.selectedItemId;
    const selectedOption = this.ageUnitOption.find(item => item.id === selectedItemId);
    return selectedOption ? selectedOption?.data?.label : '';
  }

  addNewForm(isEditMode?: boolean) {
		this.patientPregnancyForm.markAllAsTouched();
		this.patientPregnancyForm.updateValueAndValidity();
		if (this.patientPregnancyForm.invalid) {
			return;
		}
		const formValue = this.patientPregnancyForm.value as PatientPregnancyFormModel;
    formValue.youngestChildAgeUnitLabel = this.setAgeUnitLabel(formValue);
    formValue.updatedAtFormatted = formatDateTime(getUTCDateTime(), "DD-MM-YYYY");
		if (isEditMode) {
			this.locallyAddedPregnancy.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedPregnancy.push(formValue);
		}
		this.resetForm();
	}

  resetForm() {
		this.editIndex = -1;
		this.patientPregnancyForm.reset();
	}

  validatorConfig: validatorFnType<FormGroup<PatientPregnancyForm>> = () => ({
		group: this.patientPregnancyForm,
		fields: ["isPregnant", "isBreastfeeding", "youngestChildAge.selectedItemId"]
	});

  deleteClickHandler(index: number) {
		if (!this.locallyAddedPregnancy[index].idInt) {
      return;
    }
    
    let pregnancyId = this.locallyAddedPregnancy[index]?.idInt as number;
    this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"delete_pregnancy_confirmation_msg",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("delete_pregnancy", {}, "shared"),
					deleteActionCallback: () => this.onRemovePregnancyIndividual(pregnancyId),
					successMsg: this.translocoService.translate("delete_pregnancy_success_msg", {}, "shared"),
          errorMsg: this.translocoService.translate("delete_pregnancy_error_msg", {}, "shared"),
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          this.editIndex = -1;
          this.getPregnancy();
          this.resetForm();
				}
			});
	}

  onRemovePregnancyIndividual(pregnancyId: number){
    let payload = { deletedItems: [pregnancyId], pregnancyStatus: false };
		return this.patientHealthStatusWrapperService.removePatientPregnancy(this.patientId, payload);
	};

  

  editClickHandler(data: { index: number | null; data: PatientPregnancyFormModel | PatientPregnancyViewModel }) {
		this.editIndex = data.index as number;

    if(typeof data.data.youngestChildAge == "number"){
      const formData = data.data;
      const youngestChildAge = data.data.youngestChildAge;
      const youngestChildAgeUnit = data.data.youngestChildAgeUnit;
      formData.youngestChildAge = new GroupSelectSearchFormModel();
      formData.youngestChildAge.searchText = youngestChildAge;
      formData.youngestChildAge.selectedItemId = youngestChildAgeUnit;
		  this.patientPregnancyForm.patchValue(formData as PatientPregnancyFormModel);
    }
		else{
      const formData = data.data as PatientPregnancyFormModel;
		  this.patientPregnancyForm.patchValue(formData);

    }
	}

	getPregnancy() {
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientPregnancyDetails(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
          this.locallyAddedPregnancy = [];
          if (response?.items?.length) {
						response.items.map(item => {
							this.locallyAddedPregnancy.push(PatientPregnancyFormModel.mapFromViewModel(item));
						});
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  setDefaultValue(){
    this.patientPregnancyForm.controls.youngestChildAge.controls.selectedItemId.patchValue(this.ageUnitOption[0].id);
  }

	initForm() {
		this.patientPregnancyForm = this.formBuilder.group(new PatientPregnancyForm(), {
      validators: atLeastOneValidator
    });
    if(this.editIndex != -1){
      this.editClickHandler({index: this.editIndex, data : this.formData! })
    }
	}

	checkGestationalAgeValidation() {
		if (!this.patientPregnancyForm.controls.gestationalAgeInWeeks.value) {
			return;
		}
		if (this.patientPregnancyForm.controls.gestationalAgeInWeeks.value > 52) {
			this.patientPregnancyForm.controls.isPregnant.setValue(false);
			this.patientPregnancyForm.controls.gestationalAgeInWeeks.reset();
		}
	}

	onSubmitHandler(): Observable<PatientPregnancyViewModel> {
		const pregnancyStatus = this.locallyAddedPregnancy.reduce((status, item) => {
      return status && item.isActive == 1;
    }, true);

		const payload = PatientPregnancyPayload.mapFromFormModel(
			pregnancyStatus, this.locallyAddedPregnancy
		);

		return this.patientHealthStatusWrapperService
			.addPatientPregnancy(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	onYoungestChildAgeInYearsSelect(data: GroupSelectSearchFormModel) {
		this.patientPregnancyForm.controls.youngestChildAge.controls.selectedItemId.setValue(data.selectedItemId as number);
		this.patientPregnancyForm.controls.youngestChildAge.controls.searchText.setValue(data.searchText as number);
	}
}
